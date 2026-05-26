<template>
  <div class="card">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-sm font-medium text-gray-300">PE 历史走势</h3>
      <div class="flex gap-1">
        <button
          v-for="r in ranges"
          :key="r.value"
          :class="[
            'px-2 py-1 text-xs rounded transition-colors',
            selectedRange === r.value
              ? 'bg-accent-blue text-white'
              : 'text-gray-400 hover:text-gray-200 hover:bg-surface-lighter',
          ]"
          @click="changeRange(r.value)"
        >
          {{ r.label }}
        </button>
      </div>
    </div>
    <div ref="containerRef" class="w-full h-[400px]" />
    <div v-if="loading" class="flex justify-center py-4">
      <LoadingSpinner text="加载中..." />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import {
  createChart,
  ColorType,
  LineStyle,
  type IChartApi,
} from 'lightweight-charts'
import { securityApi } from '@/api/client'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const props = defineProps<{ code: string }>()

const containerRef = ref<HTMLDivElement | null>(null)
const selectedRange = ref(5)
const loading = ref(false)
let chart: IChartApi | null = null

const ranges = [
  { label: '1Y', value: 1 },
  { label: '3Y', value: 3 },
  { label: '5Y', value: 5 },
  { label: 'ALL', value: 10 },
]

async function loadData(years: number) {
  if (!chart) return
  loading.value = true

  try {
    const data = await securityApi.getPEHistory(props.code, years)
    const ttmPoints = (data.points || [])
      .filter((p) => p.peTTM != null)
      .map((p) => ({
        time: p.date as any,
        value: p.peTTM!,
      }))

    const staticPoints = (data.points || [])
      .filter((p) => p.peStatic != null)
      .map((p) => ({
        time: p.date as any,
        value: p.peStatic!,
      }))

    // Remove old series
    while (chart.series().length > 0) {
      chart.removeSeries(chart.series()[0])
    }

    // Add PE TTM series
    const ttmSeries = chart.addLineSeries({
      color: '#3b82f6',
      lineWidth: 2,
      title: 'PE TTM',
    })
    ttmSeries.setData(ttmPoints)

    // Add PE Static series
    if (staticPoints.length > 0) {
      const staticSeries = chart.addLineSeries({
        color: '#94a3b8',
        lineWidth: 1.5,
        lineStyle: LineStyle.Dashed,
        title: 'PE Static',
      })
      staticSeries.setData(staticPoints)
    }

    chart.timeScale().fitContent()
  } finally {
    loading.value = false
  }
}

function changeRange(years: number) {
  selectedRange.value = years
  loadData(years)
}

onMounted(() => {
  if (!containerRef.value) return

  chart = createChart(containerRef.value, {
    width: containerRef.value.clientWidth,
    height: 400,
    layout: {
      background: { type: ColorType.Solid, color: '#21252b' },
      textColor: '#9ca3af',
    },
    grid: {
      vertLines: { color: '#2c313a' },
      horzLines: { color: '#2c313a' },
    },
    rightPriceScale: {
      borderColor: '#374151',
    },
    timeScale: {
      borderColor: '#374151',
      timeVisible: true,
    },
  })

  loadData(selectedRange.value)

  const observer = new ResizeObserver(() => {
    if (chart && containerRef.value) {
      chart.applyOptions({ width: containerRef.value.clientWidth })
    }
  })
  observer.observe(containerRef.value)

  onUnmounted(() => {
    observer.disconnect()
    if (chart) {
      chart.remove()
      chart = null
    }
  })
})
</script>
