import { Router } from 'express'
import {
  getStockOverview,
  getStockPEHistory,
  getStockDistribution,
} from '../services/cache.service.js'
import { refreshStockData } from '../services/scheduler.service.js'
import { validate, stockCodeSchema, yearsQuerySchema } from '../middleware/validate.js'
import { calculatePEStats } from '../services/percentile.service.js'
import { getPeHistory } from '../db/repository/pe_data.repo.js'
import { getSecurityByCode } from '../db/repository/security.repo.js'
import { logger } from '../utils/logger.js'

export const securityRoutes = Router()

/**
 * GET /:code — Get security overview with current PE + percentile
 */
securityRoutes.get('/:code', async (req, res, next) => {
  try {
    const code = stockCodeSchema.parse(req.params.code)
    const overview = await getStockOverview(code)
    res.json(overview)
  } catch (err) {
    next(err)
  }
})

/**
 * GET /:code/pe-history — PE time series for charting
 */
securityRoutes.get('/:code/pe-history', async (req, res, next) => {
  try {
    const code = stockCodeSchema.parse(req.params.code)
    const { years } = yearsQuerySchema.parse(req.query)

    // Ensure data is cached
    await getStockOverview(code)

    const history = getStockPEHistory(code, years)
    if (!history) {
      res.status(404).json({ error: 'Security not found' })
      return
    }

    res.json(history)
  } catch (err) {
    next(err)
  }
})

/**
 * GET /:code/percentile-distribution — PE distribution buckets for histogram
 */
securityRoutes.get('/:code/percentile-distribution', async (req, res, next) => {
  try {
    const code = stockCodeSchema.parse(req.params.code)

    // Ensure data is cached
    await getStockOverview(code)

    const distribution = getStockDistribution(code)
    if (!distribution) {
      res.status(404).json({ error: 'Security not found' })
      return
    }

    res.json(distribution)
  } catch (err) {
    next(err)
  }
})

/**
 * GET /:code/pe-stats — Statistical summary
 */
securityRoutes.get('/:code/pe-stats', async (req, res, next) => {
  try {
    const code = stockCodeSchema.parse(req.params.code)
    const security = getSecurityByCode(code)
    if (!security) {
      res.status(404).json({ error: 'Security not found' })
      return
    }

    const peHistory = getPeHistory(security.id!, 5)
    const stats = calculatePEStats(peHistory)

    res.json({ code, name: security.name, ...stats })
  } catch (err) {
    next(err)
  }
})

/**
 * POST /batch — Batch query multiple securities
 */
securityRoutes.post('/batch', async (req, res, next) => {
  try {
    const { codes } = req.body as { codes: string[] }
    if (!Array.isArray(codes) || codes.length === 0 || codes.length > 20) {
      res.status(400).json({ error: 'codes must be an array of 1-20 items' })
      return
    }

    const results = []
    for (const code of codes) {
      try {
        const overview = await getStockOverview(String(code))
        results.push(overview)
      } catch (err) {
        logger.warn({ code, err }, 'Batch query item failed')
        results.push({ code: String(code), name: '', error: 'Failed to fetch' })
      }
    }

    res.json({ items: results })
  } catch (err) {
    next(err)
  }
})

/**
 * POST /refresh — Manually refresh data for a list of codes
 */
securityRoutes.post('/refresh', async (req, res, next) => {
  try {
    const { codes } = req.body as { codes: string[] }
    if (!Array.isArray(codes) || codes.length === 0) {
      res.status(400).json({ error: 'codes must be a non-empty array' })
      return
    }

    const results = []
    for (const code of codes) {
      try {
        const result = await refreshStockData(String(code))
        results.push(result)
      } catch (err: any) {
        results.push({ code: String(code), status: 'error', message: err.message })
      }
    }

    res.json({ results })
  } catch (err) {
    next(err)
  }
})
