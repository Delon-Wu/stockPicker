<template>
  <div>
    <EmptyState v-if="watchlistCodes.length === 0" />
    <template v-else>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <SecurityCard
          v-for="code in watchlistCodes"
          :key="code"
          :code="code"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useWatchlist } from '@/composables/useWatchlist'
import SecurityCard from './SecurityCard.vue'
import EmptyState from './EmptyState.vue'

const { codes: watchlistCodes, loadAll } = useWatchlist()

onMounted(() => {
  loadAll()
})
</script>
