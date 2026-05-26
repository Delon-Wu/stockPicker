<template>
  <header class="border-b border-gray-700/50 bg-surface-light">
    <div class="container mx-auto px-4 h-14 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <router-link to="/" class="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <span class="text-lg font-semibold text-gray-100">PE Monitor</span>
        </router-link>
        <span class="text-xs text-gray-500 hidden sm:inline">选股看板</span>
      </div>
      <div class="flex items-center gap-4">
        <span class="text-xs hidden md:inline font-mono text-gray-600">
          自选 {{ watchlistCount }} 只
        </span>
        <RefreshIndicator />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useWatchlistStore } from '@/stores/watchlist.store'
import RefreshIndicator from '@/components/common/RefreshIndicator.vue'

const watchlist = useWatchlistStore()
const watchlistCount = computed(() => watchlist.codes.length)
</script>
