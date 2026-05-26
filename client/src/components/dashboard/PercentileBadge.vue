<template>
  <span :class="badgeClass" class="text-xs font-medium">
    {{ label }} {{ formatPercentile(value) }}
    <span v-if="hint" class="opacity-60 ml-0.5">{{ hint }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getPercentileBadgeClass } from '@/utils/color-scale'
import { formatPercentile } from '@/utils/formatters'

const props = defineProps<{
  value: number | null | undefined
  label: string
}>()

const badgeClass = computed(() => getPercentileBadgeClass(props.value))

const hint = computed(() => {
  if (props.value == null) return ''
  if (props.value < 20) return '低估'
  if (props.value > 80) return '高估'
  return ''
})
</script>
