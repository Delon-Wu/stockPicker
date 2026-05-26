import { Router } from 'express'
import { getFundOverview } from '../services/cache.service.js'
import { getFundNavHistory, getFundValuation, getFundBasicInfo } from '../services/eastmoney/fund.api.js'
import { validate, fundCodeSchema } from '../middleware/validate.js'

export const fundRoutes = Router()

/**
 * GET /:code — Fund overview with NAV and underlying index PE
 */
fundRoutes.get('/:code', async (req, res, next) => {
  try {
    const code = fundCodeSchema.parse(req.params.code)
    const overview = await getFundOverview(code)
    res.json(overview)
  } catch (err) {
    next(err)
  }
})

/**
 * GET /:code/nav-history — NAV history for charting
 */
fundRoutes.get('/:code/nav-history', async (req, res, next) => {
  try {
    const code = fundCodeSchema.parse(req.params.code)
    const [points, basicInfo] = await Promise.all([
      getFundNavHistory(code),
      getFundBasicInfo(code),
    ])

    res.json({
      code: basicInfo.code || code,
      name: basicInfo.name || '',
      points: points.map((p) => ({
        date: p.date,
        unitNAV: p.unitNAV,
        accumNAV: p.accumNAV,
      })),
    })
  } catch (err) {
    next(err)
  }
})

/**
 * POST /refresh — Refresh fund data
 */
fundRoutes.post('/refresh', async (req, res, next) => {
  try {
    const { codes } = req.body as { codes: string[] }
    if (!Array.isArray(codes) || codes.length === 0) {
      res.status(400).json({ error: 'codes must be a non-empty array' })
      return
    }

    const results = []
    for (const code of codes) {
      try {
        await getFundOverview(String(code))
        results.push({ code, status: 'success' })
      } catch (err: any) {
        results.push({ code, status: 'error', message: err.message })
      }
    }

    res.json({ results })
  } catch (err) {
    next(err)
  }
})
