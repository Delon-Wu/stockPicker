<template>
  <div>
    <button class="btn-ghost mb-4" @click="$router.push('/')">
      &larr; 返回看板
    </button>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div class="card animate-pulse space-y-3">
        <div class="h-5 bg-surface-lighter rounded w-1/3" />
        <div class="h-8 bg-surface-lighter rounded w-1/4" />
        <div class="h-4 bg-surface-lighter rounded w-1/2" />
      </div>
      <div class="card animate-pulse h-[400px] flex items-center justify-center">
        <LoadingSpinner text="加载中..." />
      </div>
    </div>

    <!-- Error -->
    <ErrorMessage
      v-else-if="error"
      :message="error"
      :retryable="true"
      @retry="load()"
    />

    <!-- Content -->
    <template v-else-if="overview">
      <SecurityInfo
        :name="overview.name"
        :code="overview.code"
        :market="overview.market"
        :category="overview.category"
        :currentPE="overview.currentPE"
        :price="overview.currentPrice"
        :change="overview.priceChangePercent"
        :percentile5yr="overview.percentile.p5yr"
        :percentile3yr="overview.percentile.p3yr"
        :percentile1yr="overview.percentile.p1yr"
      />

      <div class="mt-4 space-y-4">
        <PEHistoryChart :code="code" />
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <PercentileHistogram :code="code" />
          <StatsSummary :stats="overview.peStats" />
        </div>
      </div>

      <p class="text-xs text-gray-600 mt-6 text-center">
        数据来源: 东方财富 · 上次更新: {{ formatTime(overview.lastUpdated) }}
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useSecurityDataStore } from '@/stores/security-data.store'
import type { SecurityOverview } from '@compute-pe/shared'
import SecurityInfo from '@/components/detail/SecurityInfo.vue'
import PEHistoryChart from '@/components/detail/PEHistoryChart.vue'
import PercentileHistogram from '@/components/detail/PercentileHistogram.vue'
import StatsSummary from '@/components/detail/StatsSummary.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorMessage from '@/components/common/ErrorMessage.vue'

const route = useRoute()
const code = String(route.params.code)
const dataStore = useSecurityDataStore()

const loading = ref(true)
const error = ref<string | null>(null)
const overview = ref<SecurityOverview | null>(null)

function formatTime(iso: string | null): string {
  if (!iso) return '--'
  return new Date(iso).toLocaleString('zh-CN')
}

async function load() {
  loading.value = true
  error.value = null

  try {
    overview.value = await dataStore.fetch(code)
  } catch (err: any) {
    error.value = err?.response?.data?.error || err?.message || '加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>
