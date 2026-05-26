import axios, { type AxiosInstance } from 'axios'
import { logger } from '../../utils/logger.js'
import { EASTMONEY_REQUEST_DELAY_MS } from '@compute-pe/shared'

let lastRequestTime = 0

async function rateLimit(): Promise<void> {
  const now = Date.now()
  const elapsed = now - lastRequestTime
  if (elapsed < EASTMONEY_REQUEST_DELAY_MS) {
    await new Promise((r) => setTimeout(r, EASTMONEY_REQUEST_DELAY_MS - elapsed))
  }
  lastRequestTime = Date.now()
}

export const eastmoneyClient: AxiosInstance = axios.create({
  timeout: 15000,
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    Referer: 'https://quote.eastmoney.com/',
  },
})

eastmoneyClient.interceptors.request.use(async (config) => {
  await rateLimit()
  return config
})

eastmoneyClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    logger.warn({ url: error.config?.url, status: error.response?.status }, 'Eastmoney API error')
    // Retry once after 1 second
    await new Promise((r) => setTimeout(r, 1000))
    return eastmoneyClient.request(error.config)
  },
)

export function parseJsonp<T>(text: string): T {
  const match = text.match(/^[^(]*\(([\s\S]*)\)[^)]*$/)
  if (!match) throw new Error('Invalid JSONP response')
  return JSON.parse(match[1]) as T
}
