import { eastmoneyClient } from './client.js'
import { parseFundNavJsonp, parseFundValuationJsonp, codeToSecid } from './parsers.js'
import { logger } from '../../utils/logger.js'

export interface FundQuote {
  code: string
  name: string
  currentNAV: number | null
  accumNAV: number | null
  estimatedNAV: number | null
  estimatedChange: number | null
  navDate: string | null
}

export interface FundNavPoint {
  date: string
  unitNAV: number
  accumNAV: number
  navChange: number
}

/**
 * Get fund real-time valuation (ETF/LOF).
 * This is a JSONP endpoint that provides estimated NAV during market hours.
 */
export async function getFundValuation(code: string): Promise<FundQuote> {
  const url = `https://fundgz.1234567.com.cn/js/${code}.js`
  try {
    const { data } = await eastmoneyClient.get(url, {
      headers: { Referer: 'https://fund.eastmoney.com/' },
      transformResponse: [(d) => d], // Keep raw JSONP text
    })

    const val = parseFundValuationJsonp(data)
    return {
      code: val.fundcode,
      name: val.name,
      currentNAV: val.unitNAV,
      accumNAV: null,
      estimatedNAV: val.estimatedNAV,
      estimatedChange: val.estimatedChange,
      navDate: val.navDate,
    }
  } catch (err) {
    logger.warn({ code, err }, 'Failed to fetch fund valuation')
    return {
      code,
      name: '',
      currentNAV: null,
      accumNAV: null,
      estimatedNAV: null,
      estimatedChange: null,
      navDate: null,
    }
  }
}

/**
 * Get fund NAV history.
 */
export async function getFundNavHistory(
  code: string,
  pageSize = 2000,
): Promise<FundNavPoint[]> {
  const { data } = await eastmoneyClient.get(
    'https://api.fund.eastmoney.com/f10/lsjz',
    {
      params: {
        fundCode: code,
        pageIndex: 1,
        pageSize,
        startDate: '',
        endDate: '',
      },
      transformResponse: [(d) => d], // keep raw JSONP
      headers: { Referer: `https://fundf10.eastmoney.com/jjjz_${code}.html` },
    },
  )

  try {
    const parsed = parseFundNavJsonp(data)
    return parsed.items
  } catch {
    logger.warn({ code }, 'Failed to parse fund NAV data')
    return []
  }
}

/**
 * Get underlying index info for an ETF.
 * Allows displaying the index PE as a proxy for ETF PE.
 */
export async function getFundIndexInfo(code: string): Promise<{
  indexCode: string | null
  indexName: string | null
  indexPE: number | null
}> {
  const url = `https://fundmobapi.eastmoney.com/FundMApi/FundVPageFromNetXT.ashx`
  try {
    const { data } = await eastmoneyClient.get(url, {
      params: { fundcode: code, deviceid: 'web', plat: 'Wap' },
    })
    const info = data?.Datas?.indexinfo || {}
    return {
      indexCode: info?.indexcode || null,
      indexName: info?.indexname || null,
      indexPE: info?.pe ? parseFloat(info.pe) : null,
    }
  } catch {
    return { indexCode: null, indexName: null, indexPE: null }
  }
}

/**
 * Get fund basic info from the fund info API.
 */
export async function getFundBasicInfo(code: string): Promise<{
  code: string
  name: string
  fundType: string
}> {
  try {
    const { data } = await eastmoneyClient.get(
      `https://fundmobapi.eastmoney.com/FundMApi/FundBaseInfo.ashx`,
      {
        params: { fundcode: code, deviceid: 'web', plat: 'Wap' },
      },
    )
    return {
      code: data?.fundcode || code,
      name: data?.fundname || '',
      fundType: data?.fundtype || '',
    }
  } catch {
    return { code, name: '', fundType: '' }
  }
}
