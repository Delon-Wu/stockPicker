import { useWatchlistStore } from '@/stores/watchlist.store'
import { useSecurityDataStore } from '@/stores/security-data.store'
import { ref } from 'vue'

export function useWatchlist() {
  const watchlist = useWatchlistStore()
  const dataStore = useSecurityDataStore()
  const adding = ref(false)

  async function addSecurity(code: string) {
    const normalized = code.trim().padStart(6, '0')
    if (!/^\d{6}$/.test(normalized)) return false
    if (watchlist.has(normalized)) return false

    adding.value = true
    try {
      await dataStore.fetch(normalized)
      watchlist.add(normalized)
      return true
    } catch {
      return false
    } finally {
      adding.value = false
    }
  }

  function removeSecurity(code: string) {
    watchlist.remove(code)
  }

  async function loadAll() {
    if (watchlist.codes.length > 0) {
      await dataStore.fetchAll(watchlist.codes)
    }
  }

  return {
    codes: watchlist.codes,
    adding,
    addSecurity,
    removeSecurity,
    loadAll,
  }
}
