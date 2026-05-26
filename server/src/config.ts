import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  dbPath: process.env.DB_PATH || './data/pe-monitor.db',
  cronSchedule: process.env.CRON_SCHEDULE || '0 */1 * * *',
  logLevel: process.env.LOG_LEVEL || 'info',
  get absoluteDbPath() {
    return path.isAbsolute(this.dbPath)
      ? this.dbPath
      : path.resolve(__dirname, '..', this.dbPath)
  },
}
