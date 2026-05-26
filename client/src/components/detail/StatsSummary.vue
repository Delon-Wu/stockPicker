<template>
  <div class="card">
    <h3 class="text-sm font-medium text-gray-300 mb-3">PE 统计摘要</h3>
    <div v-if="!stats || stats.avg == null" class="text-gray-500 text-sm">
      暂无统计数据
    </div>
    <div v-else class="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
      <div>
        <p class="text-xs text-gray-500 mb-1">最小值</p>
        <p class="text-lg font-mono text-green-400">{{ formatPE(stats.min) }}</p>
      </div>
      <div>
        <p class="text-xs text-gray-500 mb-1">最大值</p>
        <p class="text-lg font-mono text-red-400">{{ formatPE(stats.max) }}</p>
      </div>
      <div>
        <p class="text-xs text-gray-500 mb-1">中位数</p>
        <p class="text-lg font-mono text-gray-200">{{ formatPE(stats.median) }}</p>
      </div>
      <div>
        <p class="text-xs text-gray-500 mb-1">均值</p>
        <p class="text-lg font-mono text-gray-200">{{ formatPE(stats.avg) }}</p>
      </div>
      <div>
        <p class="text-xs text-gray-500 mb-1">标准差</p>
        <p class="text-lg font-mono text-gray-300">{{ stats.stdDev?.toFixed(2) || '--' }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PEStats } from '@compute-pe/shared'
import { formatPE } from '@/utils/formatters'

defineProps<{
  stats: PEStats | null
}>()
</script>
