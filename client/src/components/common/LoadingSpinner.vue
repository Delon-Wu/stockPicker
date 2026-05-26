<template>
  <div class="flex items-center justify-center py-8">
    <div class="w-6 h-6 border-2 border-gray-600 border-t-accent-blue rounded-full animate-spin" />
    <span v-if="text" class="ml-3 text-sm text-gray-400">{{ text }}</span>
  </div>
</template>

<script setup lang="ts">
defineProps<{ text?: string }>()
</script>
