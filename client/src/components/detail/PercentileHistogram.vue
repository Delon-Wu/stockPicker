<template>
  <div class="card">
    <h3 class="text-sm font-medium text-gray-300 mb-4">PE 分布直方图</h3>
    <div ref="containerRef" class="w-full h-[300px]" />
    <div v-if="!hasData" class="text-center py-12 text-gray-500 text-sm">
      暂无分布数据
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { securityApi } from '@/api/client'
import type { PercentileDistributionResponse } from '@compute-pe/shared'

const props = defineProps<{ code: string }>()

const containerRef = ref<HTMLDivElement | null>(null)
const hasData = ref(false)
let chart: echarts.ECharts | null = null

onMounted(async () => {
  if (!containerRef.value) return

  chart = echarts.init(containerRef.value, undefined, {
    renderer: 'canvas',
  })

  try {
    const data: PercentileDistributionResponse = await securityApi.getDistribution(props.code)

    if (!data.buckets || data.buckets.length === 0) return
    hasData.value = true

    const xLabels = data.buckets.map((b) => b.rangeLabel)
    const counts = data.buckets.map((b) => b.count)
    const currentPE = data.currentPE

    chart.setOption({
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: '#1a1d23',
        borderColor: '#374151',
        textStyle: { color: '#d1d5db', fontSize: 12 },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '12%',
        top: '5%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: xLabels,
        axisLabel: {
          color: '#6b7280',
          fontSize: 11,
          rotate: 45,
        },
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#374151' } },
      },
      yAxis: {
        type: 'value',
        name: '交易日数',
        nameTextStyle: { color: '#6b7280', fontSize: 11 },
        axisLabel: { color: '#6b7280' },
        splitLine: { lineStyle: { color: '#2c313a' } },
      },
      series: [
        {
          type: 'bar',
          data: counts.map((count, idx) => ({
            value: count,
            itemStyle: {
              color:
                currentPE != null &&
                currentPE >= data.buckets[idx].rangeMin &&
                currentPE < data.buckets[idx].rangeMax
                  ? '#ef4444'
                  : '#3b82f6',
              borderRadius: [3, 3, 0, 0],
            },
          })),
          barWidth: '70%',
        },
      ],
    })
  } catch {
    // Data loading failed
  }

  const observer = new ResizeObserver(() => {
    chart?.resize()
  })
  if (containerRef.value) observer.observe(containerRef.value)

  onUnmounted(() => {
    observer.disconnect()
    chart?.dispose()
    chart = null
  })
})
</script>
