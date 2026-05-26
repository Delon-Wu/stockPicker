import { defineStore } from 'pinia'
import { ref } from 'vue'
import { adminApi } from '@/api/client'

export const useAppStore = defineStore('app', () => {
  const lastRefresh = ref<string | null>(null)
  const isOnline = ref(true)
  const isLoading = ref(false)

  async function checkStatus() {
    try {
      const status = await adminApi.getStatus()
      lastRefresh.value = status.lastRefresh
      isOnline.value = true
    } catch {
      isOnline.value = false
    }
  }

  async function triggerRefreshAll() {
    isLoading.value = true
    try {
      await adminApi.refreshAll()
      await checkStatus()
    } finally {
      isLoading.value = false
    }
  }

  return { lastRefresh, isOnline, isLoading, checkStatus, triggerRefreshAll }
})
