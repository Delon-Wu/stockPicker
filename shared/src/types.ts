export interface SecurityInfo {
  id?: number
  code: string
  name: string
  market: string
  category: string
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface PEHistoryPoint {
  date: string
  peTTM: number | null
  peStatic: number | null
  pb: number | null
  closePrice: number
}

export interface PercentileData {
  p1yr: number | null
  p3yr: number | null
  p5yr: number | null
}

export interface PEStats {
  min: number | null
  max: number | null
  avg: number | null
  median: number | null
  stdDev: number | null
}

export interface SecurityOverview {
  code: string
  name: string
  market: string
  category: string
  currentPrice: number | null
  priceChangePercent: number | null
  currentPE: number | null
  currentPB: number | null
  percentile: PercentileData
  peStats: PEStats
  lastUpdated: string | null
}

export interface PEHistoryResponse {
  code: string
  name: string
  totalPoints: number
  points: PEHistoryPoint[]
}

export interface PercentileDistributionBucket {
  rangeLabel: string
  rangeMin: number
  rangeMax: number
  count: number
}

export interface PercentileDistributionResponse {
  code: string
  name: string
  currentPE: number | null
  buckets: PercentileDistributionBucket[]
  totalTradingDays: number
  binWidth: number
}

export interface FundInfo {
  code: string
  name: string
  fundType: string
  currentNAV: number | null
  navChange: number | null
  valuationPE: number | null
  underlyingIndex: string | null
}

export interface NAVHistoryPoint {
  date: string
  unitNAV: number
  accumNAV: number
}

export interface NAVHistoryResponse {
  code: string
  name: string
  points: NAVHistoryPoint[]
}

export interface AdminStatus {
  lastRefresh: string | null
  securitiesCount: number
  dataAge: number | null
  schedulerStatus: string
}

export interface FetchLogEntry {
  time: string
  code: string
  operation: string
  status: string
}

export interface BatchQueryRequest {
  codes: string[]
}

export interface BatchQueryResponse {
  items: SecurityOverview[]
}

export interface RefreshResult {
  code: string
  status: string
  recordsUpdated?: number
}
