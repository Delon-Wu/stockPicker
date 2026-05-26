export const API_PREFIX = '/api/v1'

export const DEFAULT_PE_HISTORY_YEARS = 5

export const MAX_PE_HISTORY_YEARS = 10

export const CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour

export const EASTMONEY_REQUEST_DELAY_MS = 200

export const TRADING_HOURS_START = { hour: 9, minute: 30 }

export const TRADING_HOURS_END = { hour: 15, minute: 0 }

export const PERCENTILE_COLORS = {
  low: '#22c55e',    // < 20% — green / undervalued
  mid: '#94a3b8',    // 20-80% — gray / fair
  high: '#ef4444',   // > 80% — red / overvalued
} as const

export const PERCENTILE_LOW_THRESHOLD = 20

export const PERCENTILE_HIGH_THRESHOLD = 80
