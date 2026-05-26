import type { KlineData, EpsData } from './eastmoney/stock.api.js'
import type { PEHistoryPoint } from '@compute-pe/shared'

/**
 * Calculate PE_TTM for each trading day given prices and quarterly EPS data.
 *
 * PE_TTM = close_price / trailing_12_months_eps
 * trailing_12_months_eps = sum of last 4 quarterly EPS values
 *
 * For each trading day, find the most recent 4 quarterly EPS reports
 * whose report_date <= trade_date.
 */
export function calculatePEHistory(
  klines: KlineData[],
  epsData: EpsData[],
): PEHistoryPoint[] {
  if (klines.length === 0 || epsData.length === 0) return []

  // Sort EPS by report date ascending
  const sortedEps = [...epsData].sort((a, b) =>
    a.reportDate.localeCompare(b.reportDate),
  )

  const result: PEHistoryPoint[] = []

  for (const kline of klines) {
    const tradeDate = kline.date
    const closePrice = kline.close

    // Find EPS reports with report_date <= trade_date
    const availableEps = sortedEps.filter(
      (e) => e.reportDate <= tradeDate,
    )

    if (availableEps.length === 0) {
      result.push({
        date: tradeDate,
        peTTM: null,
        peStatic: null,
        pb: null,
        closePrice,
      })
      continue
    }

    // Take last 4 available quarters
    const last4 = availableEps.slice(-4)

    // TTM EPS = sum of last 4 quarters (use actual, fallback to diluted)
    const epsTTM = last4.reduce((sum, e) => {
      const eps = e.actualEps ?? e.dilutedEps
      return sum + (eps ?? 0)
    }, 0)

    const peTTM = epsTTM > 0 ? closePrice / epsTTM : null

    // Static PE: use last full-year EPS (Q4 report)
    const annualEps = availableEps
      .filter((e) => e.reportType === 4)
      .at(-1)

    const peStatic = annualEps
      ? closePrice / (annualEps.actualEps ?? annualEps.dilutedEps ?? 1)
      : null

    result.push({
      date: tradeDate,
      peTTM: peTTM !== null ? Math.round(peTTM * 100) / 100 : null,
      peStatic: peStatic !== null ? Math.round(peStatic * 100) / 100 : null,
      pb: null,
      closePrice,
    })
  }

  return result
}

/**
 * Calculate PE for a single point in time (current snapshot).
 */
export function calculateCurrentPE(
  price: number,
  epsData: EpsData[],
): { peTTM: number | null; peStatic: number | null } {
  const sortedEps = epsData
    .filter((e) => e.reportDate <= new Date().toISOString().slice(0, 10))
    .sort((a, b) => a.reportDate.localeCompare(b.reportDate))

  const last4 = sortedEps.slice(-4)
  const epsTTM = last4.reduce((sum, e) => {
    const eps = e.actualEps ?? e.dilutedEps
    return sum + (eps ?? 0)
  }, 0)

  const peTTM = epsTTM > 0 ? price / epsTTM : null

  const annualEps = sortedEps.filter((e) => e.reportType === 4).at(-1)
  const peStatic = annualEps
    ? price / (annualEps.actualEps ?? annualEps.dilutedEps ?? 1)
    : null

  return {
    peTTM: peTTM !== null ? Math.round(peTTM * 100) / 100 : null,
    peStatic: peStatic !== null ? Math.round(peStatic * 100) / 100 : null,
  }
}
