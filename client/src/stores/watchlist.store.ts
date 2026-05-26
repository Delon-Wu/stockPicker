import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const STORAGE_KEY = 'pe-monitor-watchlist'

function loadFromStorage(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export const useWatchlistStore = defineStore('watchlist', () => {
  const codes = ref<string[]>(loadFromStorage())

  // Auto-persist to localStorage
  watch(
    codes,
    (val) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    },
    { deep: true },
  )

  function add(code: string) {
    const normalized = code.trim().padStart(6, '0')
    if (!codes.value.includes(normalized)) {
      codes.value.push(normalized)
    }
  }

  function remove(code: string) {
    const idx = codes.value.indexOf(code)
    if (idx > -1) codes.value.splice(idx, 1)
  }

  function has(code: string): boolean {
    return codes.value.includes(code)
  }

  return { codes, add, remove, has }
})
