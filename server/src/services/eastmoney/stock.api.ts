import { eastmoneyClient } from './client.js'
import { codeToSecid, parseKlineRow } from './parsers.js'
import { logger } from '../../utils/logger.js'

export interface StockQuote {
  code: string
  name: string
  price: number
  open: number
  high: number
  low: number
  prevClose: number
  change: number
  changePercent: number
  peTTM: number | null   // f162 dynamic PE
  peStatic: number | null // f115 static PE
  pb: number | null       // f167
  totalMarketCap: number | null
  volume: number
  amount: number
  turnoverRate: number | null
}

export interface KlineData {
  date: string
  open: number
  close: number
  high: number
  low: number
  volume: number
  amount: number
}

export interface EpsData {
  reportDate: string
  actualEps: number | null
  dilutedEps: number | null
  reportType: number // 1=Q1, 2=mid, 3=Q3, 4=annual
  fiscalYear: number
}

/**
 * Get real-time stock quote including PE data.
 */
export async function getStockQuote(code: string): Promise<StockQuote> {
  const { secid } = codeToSecid(code)

  const fields = [
    'f43',  // latest price
    'f44',  // high
    'f45',  // low
    'f46',  // open
    'f47',  // volume
    'f48',  // amount
    'f50',  // quantity ratio
    'f57',  // code
    'f58',  // name
    'f60',  // prev close
    'f116', // total market cap
    'f117', // circulating market cap
    'f162', // PE TTM (dynamic)
    'f167', // PB
    'f168', // turnover rate
    'f169', // change
    'f170', // change percent
  ].join(',')

  const { data } = await eastmoneyClient.get(
    'https://push2.eastmoney.com/api/qt/stock/get',
    {
      params: {
        secid,
        fields,
        ut: 'fa5fd1943c7b386f172d6893dbfdc7f5',
        fltt: 2,
        invt: 2,
      },
    },
  )

  const d = data?.data
  if (!d) throw new Error(`No data returned for stock: ${code}`)

  return {
    code: d.f57 || code,
    name: d.f58 || '',
    price: d.f43 ?? null,
    open: d.f46 ?? null,
    high: d.f44 ?? null,
    low: d.f45 ?? null,
    prevClose: d.f60 ?? null,
    change: d.f169 ?? null,
    changePercent: d.f170 ?? null,
    peTTM: d.f162 !== undefined && d.f162 !== '-' ? d.f162 / 1 : null,
    peStatic: null,
    pb: d.f167 !== undefined && d.f167 !== '-' ? d.f167 / 1 : null,
    totalMarketCap: d.f116 ?? null,
    volume: d.f47 ?? null,
    amount: d.f48 ?? null,
    turnoverRate: d.f168 ?? null,
  }
}

/**
 * Get daily K-line data. The API returns at most ~1000 records.
 * For multi-year data, we paginate by adjusting the end date.
 */
export async function getKlineDaily(
  code: string,
  startDate: string,
  endDate: string,
): Promise<KlineData[]> {
  const { secid } = codeToSecid(code)

  const allKlines: KlineData[] = []
  let currentEnd = endDate

  while (true) {
    const { data } = await eastmoneyClient.get(
      'https://push2his.eastmoney.com/api/qt/stock/kline/get',
      {
        params: {
          secid,
          fields1: 'f1,f2,f3',
          fields2: 'f51,f52,f53,f54,f55,f56,f57',
          klt: 101, // daily
          fqt: 1,   // forward adjusted
          end: currentEnd,
          lmt: 500,
        },
      },
    )

    const klines = data?.data?.klines as string[] | null
    if (!klines || klines.length === 0) break

    for (const row of klines) {
      const parsed = parseKlineRow(row)
      if (parsed.date >= startDate && parsed.date <= currentEnd) {
        allKlines.push(parsed)
      }
    }

    // Check if we have data older than startDate
    const earliest = parseKlineRow(klines[klines.length - 1])
    if (earliest.date <= startDate || klines.length < 500) break

    // Paginate: set end to day before earliest returned date
    currentEnd = earliest.date
  }

  // Sort ascending by date
  allKlines.sort((a, b) => a.date.localeCompare(b.date))

  return allKlines
}

/**
 * Get quarterly EPS data from Eastmoney financial reports API.
 */
export async function getEpsData(code: string): Promise<EpsData[]> {
  const { market } = codeToSecid(code)
  const marketCode = market === 'SH' ? `SH${code}` : `SZ${code}`

  // Try the main financial API
  const { data } = await eastmoneyClient.get(
    'https://datacenter-web.eastmoney.com/api/data/v1/get',
    {
      params: {
        reportName: 'RPT_LICO_FN_CPD',
        columns: 'SECURITY_CODE,NOTICE_DATE,REPORT_DATE,BASIC_EPS,DILUTED_EPS,TOTAL_OPERATE_INCOME,PARENT_NETPROFIT',
        filter: `(SECURITY_CODE="${code}")`,
        pageNumber: 1,
        pageSize: 50,
        sortTypes: -1,
        sortColumns: 'REPORT_DATE',
        source: 'WEB',
        client: 'WEB',
      },
    },
  )

  const rows = data?.result?.data || []
  if (rows.length === 0) {
    logger.warn({ code }, 'No EPS data found')
    return []
  }

  return rows.map((row: any) => {
    const reportDate = row.REPORT_DATE
    const month = parseInt(reportDate.slice(5, 7), 10)
    let reportType: number
    if (month === 3) reportType = 1
    else if (month === 6) reportType = 2
    else if (month === 9) reportType = 3
    else reportType = 4

    return {
      reportDate,
      actualEps: row.BASIC_EPS != null ? row.BASIC_EPS : null,
      dilutedEps: row.DILUTED_EPS != null ? row.DILUTED_EPS : null,
      reportType,
      fiscalYear: parseInt(reportDate.slice(0, 4), 10),
    }
  })
}

/**
 * Search stocks by keyword.
 */
export async function searchStocks(query: string): Promise<Array<{ code: string; name: string }>> {
  const { data } = await eastmoneyClient.get(
    'https://searchadapter.eastmoney.com/api/suggest/get',
    {
      params: {
        input: query,
        type: 14,
        token: 'D43BF722C8E33BDC906FB84D85E326E8',
        markettype: '',
        count: 10,
      },
    },
  )

  const stocks = data?.QuotationCodeTable?.Data || []
  return stocks
    .filter((s: any) => s.StockID && s.StockName)
    .map((s: any) => ({
      code: s.StockID,
      name: s.StockName,
    }))
}
