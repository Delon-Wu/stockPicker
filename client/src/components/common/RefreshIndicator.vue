<template>
  <div class="flex items-center gap-2 text-xs text-gray-500">
    <span
      class="inline-block w-2 h-2 rounded-full"
      :class="statusDotClass"
    />
    <span v-if="appStore.lastRefresh" class="hidden sm:inline">
      更新于 {{ formatTime(appStore.lastRefresh) }}
    </span>
    <span v-else class="hidden sm:inline">等待数据</span>
    <button
      class="btn-ghost text-xs px-2 py-1"
      :disabled="appStore.isLoading"
      @click="handleRefresh"
    >
      <span v-if="appStore.isLoading" class="inline-block w-3 h-3 border border-gray-500 border-t-gray-300 rounded-full animate-spin mr-1" />
      {{ appStore.isLoading ? '刷新中' : '刷新' }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAppStore } from '@/stores/app.store'
import { useSecurityDataStore } from '@/stores/security-data.store'
import { useWatchlistStore } from '@/stores/watchlist.store'

const appStore = useAppStore()
const dataStore = useSecurityDataStore()
const watchlist = useWatchlistStore()

const statusDotClass = computed(() => {
  if (appStore.isLoading) return 'bg-yellow-400 animate-pulse'
  if (appStore.isOnline) return 'bg-green-500'
  return 'bg-red-500'
})

function formatTime(iso: string): string {
  const d = new Date(iso)
  const now = Date.now()
  const diff = now - d.getTime()
  const mins = Math.floor(diff / 60000)

  if (mins < 1) return '刚刚'
  if (mins < 60) return `${mins}分钟前`
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

async function handleRefresh() {
  await dataStore.fetchAll(watchlist.codes)
  await appStore.checkStatus()
}

onMounted(() => {
  appStore.checkStatus()
})
</script>
