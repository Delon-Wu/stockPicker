import type { SecurityOverview, PEHistoryResponse, PercentileDistributionResponse } from '@compute-pe/shared'
import { CACHE_TTL_MS } from '@compute-pe/shared'
import { getSecurityByCode, upsertSecurity } from '../db/repository/security.repo.js'
import {
  getPeHistory,
  getLatestPeData,
  insertPeDataBatch,
  getLatestFetchDate,
  type PeDataRow,
} from '../db/repository/pe_data.repo.js'
import { insertFetchLog } from '../db/repository/fetch_log.repo.js'
import { getStockQuote, getKlineDaily, getEpsData } from './eastmoney/stock.api.js'
import { calculatePEHistory, calculateCurrentPE } from './pe-calculator.js'
import { calculatePercentile, calculatePEStats, buildDistributionBuckets } from './percentile.service.js'
import { getFundBasicInfo, getFundValuation } from './eastmoney/fund.api.js'
import { logger } from '../utils/logger.js'

/**
 * Fetch and cache data for a stock. Returns the security overview.
 *
 * Flow:
 * 1. Check if we have cached data in pe_data table
 * 2. If data is fresh (< 1 hour), return from cache
 * 3. If stale or missing, fetch from Eastmoney API, calculate PE, upsert
 */
export async function getStockOverview(code: string): Promise<SecurityOverview> {
  // Check if we have a valid cached security
  let security = getSecurityByCode(code)

  // Fetch latest quote (always — it's cheap and current price is important)
  const quote = await getStockQuote(code)

  // Upsert security basic info
  security = upsertSecurity({
    code: quote.code,
    name: quote.name,
    market: code.startsWith('6') || code.startsWith('5') ? 'SH' : 'SZ',
    category: 'stock',
  })

  // Check if we need to recalculate PE data
  const lastFetchDate = getLatestFetchDate(security.id!)
  const shouldRecalculate = !lastFetchDate ||
    (Date.now() - new Date(lastFetchDate).getTime()) > CACHE_TTL_MS

  if (shouldRecalculate) {
    try {
      await refreshStockPEHistory(security.id!, code)
      logger.info({ code }, 'PE data refreshed')
    } catch (err) {
      logger.warn({ code, err }, 'Failed to refresh PE data, using cached if available')
    }
  }

  // Retrieve PE history and calculate metrics
  const peHistory = getPeHistory(security.id!, 5)
  const latestPE = getLatestPeData(security.id!)

  const currentPE = quote.peTTM ?? latestPE?.pe_ttm ?? null

  const percentile = currentPE !== null
    ? calculatePercentile(currentPE, peHistory)
    : { p1yr: null, p3yr: null, p5yr: null }

  const peStats = calculatePEStats(peHistory)

  return {
    code: quote.code,
    name: quote.name,
    market: security.market,
    category: security.category,
    currentPrice: quote.price,
    priceChangePercent: quote.changePercent,
    currentPE,
    currentPB: quote.pb,
    percentile,
    peStats,
    lastUpdated: lastFetchDate || new Date().toISOString(),
  }
}

/**
 * Get PE history for charting.
 */
export function getStockPEHistory(
  code: string,
  years: number,
): PEHistoryResponse | null {
  const security = getSecurityByCode(code)
  if (!security) return null

  const peHistory = getPeHistory(security.id!, years)

  return {
    code: security.code,
    name: security.name,
    totalPoints: peHistory.length,
    points: peHistory.map((p) => ({
      date: p.trade_date,
      peTTM: p.pe_ttm,
      peStatic: p.pe_static,
      pb: p.pb,
      closePrice: p.close_price,
    })),
  }
}

/**
 * Get percentile distribution for histogram.
 */
export function getStockDistribution(
  code: string,
): PercentileDistributionResponse | null {
  const security = getSecurityByCode(code)
  if (!security) return null

  const peHistory = getPeHistory(security.id!, 5)
  const latestPE = getLatestPeData(security.id!)

  const { buckets, binWidth, totalTradingDays } = buildDistributionBuckets(
    peHistory,
    latestPE?.pe_ttm ?? null,
  )

  return {
    code: security.code,
    name: security.name,
    currentPE: latestPE?.pe_ttm ?? null,
    buckets,
    totalTradingDays,
    binWidth,
  }
}

/**
 * Fetch fund info. For ETFs, try to get underlying index PE.
 */
export async function getFundOverview(code: string) {
  const [valuation, basicInfo] = await Promise.all([
    getFundValuation(code),
    getFundBasicInfo(code),
  ])

  return {
    code,
    name: basicInfo.name || valuation.name,
    fundType: basicInfo.fundType || 'fund',
    currentNAV: valuation.currentNAV,
    navChange: valuation.estimatedChange,
    valuationPE: null,
    underlyingIndex: null,
  }
}

/**
 * Force refresh PE history for a stock.
 * Fetches 5 years of kline data + EPS, calculates PE, stores in DB.
 */
async function refreshStockPEHistory(securityId: number, code: string): Promise<void> {
  const startedAt = new Date().toISOString()
  const endDate = new Date().toISOString().slice(0, 10)
  const startDate = new Date()
  startDate.setFullYear(startDate.getFullYear() - 5)
  const startDateStr = startDate.toISOString().slice(0, 10)

  try {
    // Fetch kline and EPS in parallel
    const [klines, epsData] = await Promise.all([
      getKlineDaily(code, startDateStr, endDate),
      getEpsData(code),
    ])

    if (klines.length === 0) {
      throw new Error('No kline data returned')
    }

    // Calculate PE history
    const peHistory = calculatePEHistory(klines, epsData)

    // Insert into pe_data table
    const rows = peHistory
      .filter((p) => p.peTTM !== null || p.peStatic !== null)
      .map((p) => ({
        trade_date: p.date,
        pe_ttm: p.peTTM,
        pe_static: p.peStatic,
        pb: p.pb,
        close_price: p.closePrice,
      }))

    if (rows.length > 0) {
      insertPeDataBatch(rows, securityId)
    }

    insertFetchLog({
      securityId,
      source: 'eastmoney-stock',
      operation: 'full_sync',
      recordsFetched: klines.length,
      status: 'success',
      startedAt,
      finishedAt: new Date().toISOString(),
    })
  } catch (err: any) {
    insertFetchLog({
      securityId,
      source: 'eastmoney-stock',
      operation: 'full_sync',
      status: 'error',
      errorMessage: err?.message || 'Unknown error',
      startedAt,
      finishedAt: new Date().toISOString(),
    })
    throw err
  }
}
