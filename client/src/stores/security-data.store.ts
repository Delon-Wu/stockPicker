import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { securityApi } from '@/api/client'
import type { SecurityOverview } from '@compute-pe/shared'

interface CacheEntry {
  data: SecurityOverview
  fetchedAt: number
}

const TTL = 5 * 60 * 1000 // 5 minutes

export const useSecurityDataStore = defineStore('security-data', () => {
  const cache = ref<Record<string, CacheEntry>>({})
  const loading = ref<Record<string, boolean>>({})
  const errors = ref<Record<string, string>>({})

  const getOverview = (code: string): SecurityOverview | null => {
    const entry = cache.value[code]
    if (!entry) return null
    if (Date.now() - entry.fetchedAt > TTL) return null
    return entry.data
  }

  async function fetch(code: string): Promise<SecurityOverview> {
    // Return cached if fresh
    const cached = getOverview(code)
    if (cached) return cached

    loading.value[code] = true
    errors.value[code] = ''

    try {
      const data = await securityApi.getOverview(code)
      cache.value[code] = { data, fetchedAt: Date.now() }
      return data
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.message || 'Unknown error'
      errors.value[code] = msg
      throw err
    } finally {
      loading.value[code] = false
    }
  }

  async function fetchAll(codes: string[]): Promise<void> {
    if (codes.length === 0) return

    try {
      const { items } = await securityApi.batch(codes)
      for (const item of items) {
        cache.value[item.code] = { data: item, fetchedAt: Date.now() }
      }
    } catch {
      // Fall back to individual fetches
      for (const code of codes) {
        try {
          await fetch(code)
        } catch {
          // Skip failed items
        }
      }
    }
  }

  async function refresh(code: string): Promise<SecurityOverview> {
    loading.value[code] = true
    try {
      await securityApi.refresh([code])
      const data = await securityApi.getOverview(code)
      cache.value[code] = { data, fetchedAt: Date.now() }
      return data
    } finally {
      loading.value[code] = false
    }
  }

  function isLoading(code: string) {
    return loading.value[code] || false
  }

  function getError(code: string) {
    return errors.value[code] || null
  }

  return { cache, loading, errors, getOverview, fetch, fetchAll, refresh, isLoading, getError }
})
