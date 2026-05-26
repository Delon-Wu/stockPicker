import cron from 'node-cron'
import { config } from '../config.js'
import { logger } from '../utils/logger.js'
import { getAllActiveSecurities } from '../db/repository/security.repo.js'
import { getStockOverview } from './cache.service.js'

let task: cron.ScheduledTask | null = null

export function startScheduler(): void {
  task = cron.schedule(config.cronSchedule, async () => {
    logger.info('Scheduled refresh triggered')
    try {
      await refreshAllSecurities()
    } catch (err) {
      logger.error(err, 'Scheduled refresh failed')
    }
  })

  logger.info({ schedule: config.cronSchedule }, 'Scheduler registered')
}

export function stopScheduler(): void {
  if (task) {
    task.stop()
    task = null
  }
}

export function isSchedulerRunning(): boolean {
  return task !== null
}

/**
 * Refresh all active securities. Rate-limited to avoid API blocks.
 */
export async function refreshAllSecurities(): Promise<void> {
  const securities = getAllActiveSecurities()
  logger.info({ count: securities.length }, 'Refreshing all securities')

  for (const security of securities) {
    try {
      await getStockOverview(security.code)
    } catch (err) {
      logger.warn({ code: security.code, err }, 'Refresh failed for security')
    }
  }

  logger.info('All securities refreshed')
}

/**
 * Refresh a single stock and return status.
 */
export async function refreshStockData(
  code: string,
): Promise<{ code: string; status: string; recordsUpdated?: number }> {
  try {
    const overview = await getStockOverview(code)
    return { code, status: 'success', recordsUpdated: overview.currentPE ? 1 : 0 }
  } catch (err: any) {
    logger.warn({ code, err }, 'Refresh failed')
    throw err
  }
}
