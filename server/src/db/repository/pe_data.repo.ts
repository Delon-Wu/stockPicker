import type Database from 'better-sqlite3'
import type { PEHistoryPoint } from '@compute-pe/shared'
import { getDb } from '../connection.js'

export interface PeDataRow {
  security_id: number
  trade_date: string
  pe_ttm: number | null
  pe_static: number | null
  pb: number | null
  close_price: number
}

export function getPeHistory(
  securityId: number,
  years: number,
): PeDataRow[] {
  const db = getDb()
  const since = new Date()
  since.setFullYear(since.getFullYear() - years)
  const sinceStr = since.toISOString().slice(0, 10)

  return db
    .prepare(
      `SELECT * FROM pe_data WHERE security_id = ? AND trade_date >= ? ORDER BY trade_date ASC`
    )
    .all(securityId, sinceStr) as PeDataRow[]
}

export function getLatestPeData(securityId: number): PeDataRow | undefined {
  const db = getDb()
  return db
    .prepare(
      `SELECT * FROM pe_data WHERE security_id = ? ORDER BY trade_date DESC LIMIT 1`
    )
    .get(securityId) as PeDataRow | undefined
}

export function insertPeDataBatch(rows: Omit<PeDataRow, 'security_id'>[], securityId: number): void {
  const db = getDb()
  const insert = db.prepare(
    `INSERT OR REPLACE INTO pe_data (security_id, trade_date, pe_ttm, pe_static, pb, close_price, calculated)
     VALUES (?, ?, ?, ?, ?, ?, 1)`
  )

  const insertMany = db.transaction((items: Omit<PeDataRow, 'security_id'>[]) => {
    for (const item of items) {
      insert.run(
        securityId,
        item.trade_date,
        item.pe_ttm,
        item.pe_static,
        item.pb,
        item.close_price,
      )
    }
  })

  insertMany(rows)
}

export function getLatestFetchDate(securityId: number): string | null {
  const db = getDb()
  const row = db
    .prepare('SELECT MAX(trade_date) as max_date FROM pe_data WHERE security_id = ?')
    .get(securityId) as { max_date: string | null } | undefined
  return row?.max_date ?? null
}
