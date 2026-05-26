<template>
  <div
    class="card cursor-pointer hover:border-gray-500/50 transition-all duration-200 group"
    @click="$router.push(`/detail/${code}`)"
  >
    <!-- Skeleton loading -->
    <template v-if="loading">
      <div class="animate-pulse space-y-3">
        <div class="h-4 bg-surface-lighter rounded w-2/3" />
        <div class="h-8 bg-surface-lighter rounded w-1/2" />
        <div class="h-3 bg-surface-lighter rounded w-1/3" />
        <div class="h-10 bg-surface-lighter rounded" />
      </div>
      </template>

    <!-- Error state -->
    <template v-else-if="error">
      <div class="flex items-center justify-between mb-2">
        <span class="text-gray-400 font-mono text-sm">{{ code }}</span>
        <button
          class="text-gray-500 hover:text-gray-300 text-xs"
          @click.stop="remove"
        >移除</button>
      </div>
      <ErrorMessage
        :message="error"
        :retryable="true"
        @retry="retry"
      />
    </template>

    <!-- Normal state -->
    <template v-else-if="data">
      <!-- Header row -->
      <div class="flex items-center justify-between mb-3">
        <div class="min-w-0 flex-1">
          <p class="text-sm text-gray-100 truncate font-medium">{{ data.name }}</p>
          <p class="text-xs text-gray-500 font-mono">{{ code }}</p>
        </div>
        <button
          class="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all text-xs ml-2 shrink-0"
          @click.stop="remove"
        >移除</button>
      </div>

      <!-- PE display -->
      <div class="mb-3">
        <PEValueDisplay
          :value="data.currentPE"
          :change="data.priceChangePercent"
        />
        <div class="flex items-center gap-2 mt-1">
          <PercentileBadge :value="data.percentile.p5yr" label="5Y" />
          <PercentileBadge :value="data.percentile.p3yr" label="3Y" />
        </div>
        <p class="text-xs text-gray-500 mt-1">
          价格 {{ formatPrice(data.currentPrice) }}
          <span :class="getChangeColor(data.priceChangePercent)">
            {{ formatChange(data.priceChangePercent) }}
          </span>
        </p>
      </div>

      <!-- Mini sparkline -->
      <div class="h-10 mt-2" v-if="data.code">
        <SparklineChart :code="code" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useSecurityDataStore } from '@/stores/security-data.store'
import { useWatchlist } from '@/composables/useWatchlist'
import { formatPE, formatPrice, formatChange } from '@/utils/formatters'
import { getChangeColor } from '@/utils/color-scale'
import PEValueDisplay from './PEValueDisplay.vue'
import PercentileBadge from './PercentileBadge.vue'
import SparklineChart from './SparklineChart.vue'
import ErrorMessage from '@/components/common/ErrorMessage.vue'

const props = defineProps<{ code: string }>()

const dataStore = useSecurityDataStore()
const { removeSecurity } = useWatchlist()

const data = computed(() => dataStore.getOverview(props.code))
const loading = computed(() => dataStore.isLoading(props.code))
const error = computed(() => dataStore.getError(props.code))

onMounted(async () => {
  if (!data.value) {
    try {
      await dataStore.fetch(props.code)
    } catch {
      // Error stored in store
    }
  }
})

function remove() {
  removeSecurity(props.code)
}

function retry() {
  dataStore.fetch(props.code)
}
</script>
