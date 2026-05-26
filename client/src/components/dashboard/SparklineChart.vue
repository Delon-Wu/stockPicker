<template>
  <div ref="containerRef" class="w-full h-full min-h-[40px]" />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import {
  createChart,
  ColorType,
  type IChartApi,
} from 'lightweight-charts'
import { securityApi } from '@/api/client'

const props = defineProps<{ code: string }>()

const containerRef = ref<HTMLDivElement | null>(null)
let chart: IChartApi | null = null

onMounted(async () => {
  if (!containerRef.value) return

  chart = createChart(containerRef.value, {
    width: containerRef.value.clientWidth,
    height: containerRef.value.clientHeight || 40,
    layout: {
      background: { type: ColorType.Solid, color: 'transparent' },
      textColor: '#6b7280',
    },
    grid: {
      vertLines: { visible: false },
      horzLines: { visible: false },
    },
    rightPriceScale: { visible: false, borderVisible: false },
    timeScale: { visible: false, borderVisible: false },
    handleScroll: false,
    handleScale: false,
    crosshair: { vertLine: { visible: false }, horzLine: { visible: false } },
  })

  const lineSeries = chart.addLineSeries({
    color: '#3b82f6',
    lineWidth: 1.5,
  })

  try {
    const data = await securityApi.getPEHistory(props.code, 1)
    const points = (data.points || [])
      .filter((p) => p.peTTM != null)
      .map((p) => ({
        time: p.date as any,
        value: p.peTTM!,
      }))

    if (points.length > 0) {
      lineSeries.setData(points)
      chart.timeScale().fitContent()
    }
  } catch {
    // Silently fail - sparkline is optional
  }

  const observer = new ResizeObserver(() => {
    if (chart && containerRef.value) {
      chart.applyOptions({
        width: containerRef.value.clientWidth,
        height: containerRef.value.clientHeight,
      })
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
