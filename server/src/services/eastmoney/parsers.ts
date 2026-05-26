import { Market } from '@compute-pe/shared'

/**
 * Convert a stock code to Eastmoney secid format.
 * SH: 600519 → 1.600519
 * SZ: 000001 → 0.000001
 * BJ: 830799 → 0.830799
 */
export function codeToSecid(code: string): { market: Market; secid: string } {
  if (code.startsWith('6') || code.startsWith('5')) {
    return { market: Market.SH, secid: `1.${code}` }
  }
  return { market: Market.SZ, secid: `0.${code}` }
}

export function secidToMarket(secid: string): Market {
  return secid.startsWith('1.') ? Market.SH : Market.SZ
}

/**
 * Parse a kline string row into structured data.
 * Format: "date,open,close,high,low,volume,amount,amplitude,change%,turnover"
 */
export function parseKlineRow(row: string): {
  date: string
  open: number
  close: number
  high: number
  low: number
  volume: number
  amount: number
} {
  const parts = row.split(',')
  return {
    date: parts[0],
    open: parseFloat(parts[1]),
    close: parseFloat(parts[2]),
    high: parseFloat(parts[3]),
    low: parseFloat(parts[4]),
    volume: parseFloat(parts[5]),
    amount: parseFloat(parts[6]),
  }
}

/**
 * Parse Eastmoney JSONP fund NAV response.
 */
export function parseFundNavJsonp(text: string): {
  items: Array<{ date: string; unitNAV: number; accumNAV: number; navChange: number }>
} {
  const obj = JSON.parse(
    text.replace(/^jQuery[\d_]*\(/, '').replace(/\);?$/, ''),
  )

  const items = (obj.Data?.LSJZList || []).map((item: any) => ({
    date: item.FSRQ,
    unitNAV: parseFloat(item.DWJZ),
    accumNAV: parseFloat(item.LJJZ),
    navChange: parseFloat(item.JZZZL || '0'),
  }))

  return { items }
}

/**
 * Parse fund real-time valuation (JSONP: jsonpgz({...}))
 */
export function parseFundValuationJsonp(text: string): {
  fundcode: string
  name: string
  navDate: string
  unitNAV: number
  estimatedNAV: number
  estimatedChange: number
} {
  const obj = JSON.parse(
    text.replace(/^jsonpgz\(/, '').replace(/\);?$/, ''),
  )
  return {
    fundcode: obj.fundcode,
    name: obj.name,
    navDate: obj.jzrq,
    unitNAV: parseFloat(obj.dwjz),
    estimatedNAV: parseFloat(obj.gsz),
    estimatedChange: parseFloat(obj.gszzl),
  }
}

/**
 * Parse stock search results from clist/get API.
 */
export function parseSearchResults(data: any): Array<{ code: string; name: string }> {
  const diffs = data?.data?.diff || []
  return diffs.map((item: any) => ({
    code: item.f12,
    name: item.f14,
  }))
}
