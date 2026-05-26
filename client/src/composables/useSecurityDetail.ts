import { ref, computed } from 'vue'
import { securityApi } from '@/api/client'
import type { PEHistoryResponse, PercentileDistributionResponse } from '@compute-pe/shared'

export function useSecurityDetail() {
  const peHistory = ref<PEHistoryResponse | null>(null)
  const distribution = ref<PercentileDistributionResponse | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const timeRange = ref<number>(5)

  const pePoints = computed(() => peHistory.value?.points || [])

  async function load(code: string) {
    loading.value = true
    error.value = null

    try {
      const [hist, dist] = await Promise.all([
        securityApi.getPEHistory(code, timeRange.value),
        securityApi.getDistribution(code),
      ])
      peHistory.value = hist
      distribution.value = dist
    } catch (err: any) {
      error.value = err?.response?.data?.error || err?.message || 'Failed to load detail'
    } finally {
      loading.value = false
    }
  }

  async function changeTimeRange(code: string, years: number) {
    timeRange.value = years
    await load(code)
  }

  return { peHistory, distribution, loading, error, pePoints, timeRange, load, changeTimeRange }
}
