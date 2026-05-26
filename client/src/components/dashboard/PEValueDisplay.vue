<template>
  <div class="flex items-baseline gap-1">
    <span class="text-xs text-gray-500">PE</span>
    <span class="text-2xl font-bold font-mono tabular-nums">
      {{ formatPE(value) }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { formatPE } from '@/utils/formatters'

defineProps<{
  value: number | null | undefined
  change?: number | null | undefined
}>()
</script>
