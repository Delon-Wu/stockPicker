import type Database from 'better-sqlite3'
import { getDb } from '../connection.js'
import type { FetchLogEntry } from '@compute-pe/shared'

export function insertFetchLog(params: {
  securityId?: number
  source: string
  operation: string
  recordsFetched?: number
  status: string
  errorMessage?: string
  startedAt: string
  finishedAt?: string
}): void {
  const db = getDb()
  db.prepare(
    `INSERT INTO fetch_log (security_id, source, operation, records_fetched, status, error_message, started_at, finished_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    params.securityId ?? null,
    params.source,
    params.operation,
    params.recordsFetched ?? 0,
    params.status,
    params.errorMessage ?? null,
    params.startedAt,
    params.finishedAt ?? null,
  )
}

export function getRecentLogs(limit = 50): FetchLogEntry[] {
  const db = getDb()
  const rows = db
    .prepare(
      `SELECT
        started_at as time,
        COALESCE((SELECT code FROM securities WHERE id = fetch_log.security_id), 'system') as code,
        operation,
        status
       FROM fetch_log
       ORDER BY started_at DESC
       LIMIT ?`
    )
    .all(limit) as FetchLogEntry[]
  return rows
}

export function getLastRefreshTime(): string | null {
  const db = getDb()
  const row = db
    .prepare(
      `SELECT MAX(finished_at) as last_refresh FROM fetch_log WHERE status = 'success'`
    )
    .get() as { last_refresh: string | null } | undefined
  return row?.last_refresh ?? null
}
