import { onMounted, onUnmounted, ref } from 'vue'
import { useAppStore } from '@/stores/app.store'

export function useAutoRefresh(intervalMs = 60_000) {
  const appStore = useAppStore()
  const lastRefresh = ref<string | null>(null)
  let timer: ReturnType<typeof setInterval> | null = null

  onMounted(() => {
    appStore.checkStatus()
    lastRefresh.value = appStore.lastRefresh

    timer = setInterval(async () => {
      await appStore.checkStatus()
      if (appStore.lastRefresh !== lastRefresh.value) {
        lastRefresh.value = appStore.lastRefresh
        // A refresh happened — consumer can watch this
      }
    }, intervalMs)
  })

  onUnmounted(() => {
    if (timer) clearInterval(timer)
  })

  return { lastRefresh }
}
