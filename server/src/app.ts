import express from 'express'
import cors from 'cors'
import { errorHandler } from './middleware/error-handler.js'
import { securityRoutes } from './routes/security.routes.js'
import { fundRoutes } from './routes/fund.routes.js'
import { adminRoutes } from './routes/admin.routes.js'
import { API_PREFIX } from '@compute-pe/shared'

export function createApp() {
  const app = express()

  app.use(cors())
  app.use(express.json())

  app.use(`${API_PREFIX}/securities`, securityRoutes)
  app.use(`${API_PREFIX}/funds`, fundRoutes)
  app.use(`${API_PREFIX}/admin`, adminRoutes)

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.use(errorHandler)

  return app
}
