import { createApp } from './app.js'
import { config } from './config.js'
import { logger } from './utils/logger.js'
import { getDb } from './db/connection.js'
import { runMigrations } from './db/migrate.js'
import { startScheduler } from './services/scheduler.service.js'

async function main() {
  // Initialize database
  const db = getDb()
  runMigrations(db)
  logger.info('Database initialized')

  // Start scheduled updates
  startScheduler()
  logger.info('Scheduler started')

  // Start HTTP server
  const app = createApp()
  app.listen(config.port, () => {
    logger.info(`Server running on http://localhost:${config.port}`)
  })
}

main().catch((err) => {
  logger.error(err, 'Failed to start server')
  process.exit(1)
})
