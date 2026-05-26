import axios from 'axios'
import type {
  SecurityOverview,
  PEHistoryResponse,
  PercentileDistributionResponse,
  PEStats,
  NAVHistoryResponse,
  FundInfo,
  AdminStatus,
  FetchLogEntry,
  BatchQueryResponse,
  RefreshResult,
} from '@compute-pe/shared'

const http = axios.create({
  baseURL: '/api/v1',
  timeout: 30000,
})

export const securityApi = {
  getOverview: (code: string) =>
    http.get<SecurityOverview>(`/securities/${code}`).then((r) => r.data),

  getPEHistory: (code: string, years = 5) =>
    http
      .get<PEHistoryResponse>(`/securities/${code}/pe-history`, { params: { years } })
      .then((r) => r.data),

  getDistribution: (code: string) =>
    http
      .get<PercentileDistributionResponse>(`/securities/${code}/percentile-distribution`)
      .then((r) => r.data),

  getStats: (code: string) =>
    http.get<PEStats>(`/securities/${code}/pe-stats`).then((r) => r.data),

  batch: (codes: string[]) =>
    http.post<BatchQueryResponse>('/securities/batch', { codes }).then((r) => r.data),

  refresh: (codes: string[]) =>
    http
      .post<{ results: RefreshResult[] }>('/securities/refresh', { codes })
      .then((r) => r.data),
}

export const fundApi = {
  getOverview: (code: string) =>
    http.get<FundInfo>(`/funds/${code}`).then((r) => r.data),

  getNavHistory: (code: string) =>
    http.get<NAVHistoryResponse>(`/funds/${code}/nav-history`).then((r) => r.data),

  refresh: (codes: string[]) =>
    http
      .post<{ results: RefreshResult[] }>('/funds/refresh', { codes })
      .then((r) => r.data),
}

export const adminApi = {
  getStatus: () =>
    http.get<AdminStatus>('/admin/status').then((r) => r.data),

  getLogs: () =>
    http.get<{ logs: FetchLogEntry[] }>('/admin/logs').then((r) => r.data),

  refreshAll: () =>
    http.post('/admin/refresh-all').then((r) => r.data),
}
