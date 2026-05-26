import type Database from 'better-sqlite3'
import type { SecurityInfo } from '@compute-pe/shared'
import { getDb } from '../connection.js'

export function getSecurityByCode(code: string): SecurityInfo | undefined {
  const db = getDb()
  return db
    .prepare('SELECT * FROM securities WHERE code = ? AND is_active = 1')
    .get(code) as SecurityInfo | undefined
}

export function getAllActiveSecurities(): SecurityInfo[] {
  const db = getDb()
  return db
    .prepare('SELECT * FROM securities WHERE is_active = 1')
    .all() as SecurityInfo[]
}

export function upsertSecurity(security: Omit<SecurityInfo, 'id' | 'isActive' | 'createdAt' | 'updatedAt'>): SecurityInfo {
  const db = getDb()
  const existing = db
    .prepare('SELECT id FROM securities WHERE code = ? AND market = ?')
    .get(security.code, security.market) as { id: number } | undefined

  if (existing) {
    db.prepare(
      `UPDATE securities SET name = ?, category = ?, is_active = 1, updated_at = datetime('now') WHERE id = ?`
    ).run(security.name, security.category, existing.id)
    return db.prepare('SELECT * FROM securities WHERE id = ?').get(existing.id) as SecurityInfo
  }

  const result = db
    .prepare(
      `INSERT INTO securities (code, name, market, category) VALUES (?, ?, ?, ?)`
    )
    .run(security.code, security.name, security.market, security.category)

  return db
    .prepare('SELECT * FROM securities WHERE id = ?')
    .get(result.lastInsertRowid) as SecurityInfo
}

export function deactivateSecurity(code: string): void {
  const db = getDb()
  db.prepare(
    `UPDATE securities SET is_active = 0, updated_at = datetime('now') WHERE code = ?`
  ).run(code)
}
