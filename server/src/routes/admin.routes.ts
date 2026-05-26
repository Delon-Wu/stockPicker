import { Router } from 'express'
import { getRecentLogs, getLastRefreshTime } from '../db/repository/fetch_log.repo.js'
import { getAllActiveSecurities } from '../db/repository/security.repo.js'
import { refreshAllSecurities, isSchedulerRunning } from '../services/scheduler.service.js'
import type { AdminStatus } from '@compute-pe/shared'

export const adminRoutes = Router()

/**
 * GET /status — System status
 */
adminRoutes.get('/status', (_req, res) => {
  const lastRefresh = getLastRefreshTime()
  const securities = getAllActiveSecurities()

  const status: AdminStatus = {
    lastRefresh,
    securitiesCount: securities.length,
    dataAge: lastRefresh
      ? Math.round((Date.now() - new Date(lastRefresh).getTime()) / 1000)
      : null,
    schedulerStatus: isSchedulerRunning() ? 'running' : 'stopped',
  }

  res.json(status)
})

/**
 * GET /logs — Recent fetch logs
 */
adminRoutes.get('/logs', (_req, res) => {
  const logs = getRecentLogs(50)
  res.json({ logs })
})

/**
 * POST /refresh-all — Force refresh all tracked securities
 */
adminRoutes.post('/refresh-all', async (_req, res, next) => {
  try {
    await refreshAllSecurities()
    res.json({ status: 'refresh started' })
  } catch (err) {
    next(err)
  }
})
