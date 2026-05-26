<template>
  <div class="card">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-lg font-semibold text-gray-100">{{ name }}</h2>
        <p class="text-sm text-gray-500 font-mono">{{ code }} · {{ market }} · {{ category }}</p>
      </div>
      <div class="text-right">
        <PEValueDisplay :value="currentPE" />
        <div class="flex gap-2 mt-1">
          <PercentileBadge :value="percentile5yr" label="5Y分位" />
          <PercentileBadge :value="percentile3yr" label="3Y分位" />
          <PercentileBadge :value="percentile1yr" label="1Y分位" />
        </div>
      </div>
    </div>
    <div class="mt-3 flex items-center gap-4 text-sm">
      <span class="text-gray-400">
        价格 <span class="text-gray-200 font-mono">{{ formatPrice(price) }}</span>
      </span>
      <span :class="getChangeColor(change)">
        {{ formatChange(change) }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import PEValueDisplay from '@/components/dashboard/PEValueDisplay.vue'
import PercentileBadge from '@/components/dashboard/PercentileBadge.vue'
import { formatPrice, formatChange } from '@/utils/formatters'
import { getChangeColor } from '@/utils/color-scale'

defineProps<{
  name: string
  code: string
  market: string
  category: string
  currentPE: number | null
  price: number | null
  change: number | null
  percentile5yr: number | null
  percentile3yr: number | null
  percentile1yr: number | null
}>()
</script>
