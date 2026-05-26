<template>
  <div class="card border-red-500/30 bg-red-500/5 text-center py-8">
    <p class="text-red-400 mb-2">{{ message }}</p>
    <button v-if="retryable" class="btn-ghost text-sm" @click="$emit('retry')">
      重试
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  message: string
  retryable?: boolean
}>()
defineEmits<{ retry: [] }>()
</script>
