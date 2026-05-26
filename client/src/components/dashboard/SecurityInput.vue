<template>
  <div class="flex gap-3">
    <div class="flex-1 max-w-md relative">
      <input
        v-model="inputValue"
        class="input w-full font-mono"
        :class="{ 'border-red-500/50': errorMsg }"
        placeholder="输入代码，如 600519"
        :disabled="loading"
        @keyup.enter="handleAdd"
      />
      <p v-if="errorMsg" class="text-xs text-red-400 mt-1">{{ errorMsg }}</p>
    </div>
    <button
      class="btn-primary"
      :disabled="loading || !inputValue.trim()"
      @click="handleAdd"
    >
      <span v-if="loading" class="flex items-center gap-2">
        <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        查询中...
      </span>
      <span v-else>添加到看板</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useWatchlist } from '@/composables/useWatchlist'

const { adding, addSecurity } = useWatchlist()

const inputValue = ref('')
const loading = ref(false)
const errorMsg = ref('')

async function handleAdd() {
  const code = inputValue.value.trim()
  if (!code) return

  errorMsg.value = ''
  loading.value = true

  try {
    const ok = await addSecurity(code)
    if (!ok) {
      errorMsg.value = '未找到该证券或已存在于自选池'
    } else {
      inputValue.value = ''
    }
  } catch {
    errorMsg.value = '查询失败，请检查代码'
  } finally {
    loading.value = false
  }
}
</script>
