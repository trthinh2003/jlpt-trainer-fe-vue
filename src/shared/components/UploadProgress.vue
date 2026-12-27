<script setup lang="ts">
import { tr } from '@/shared/i18n'
import AppLoading from './AppLoading.vue'

defineProps<{ share: number }>()
</script>

<template>
  <!-- The file has arrived, but the server still has to store it. -->
  <AppLoading v-if="share >= 1" compact :label="tr('Máy chủ đang lưu bài…')" />
  <div v-else class="upload-progress">
    <div><span>{{ tr('Đang tải lên…') }}</span><span>{{ Math.floor(share * 100) }}%</span></div>
    <progress :value="share" :aria-label="tr('Đang tải lên…')" />
  </div>
</template>

<style scoped>
.upload-progress { display: grid; gap: 7px; width: min(100%, 24rem); padding: 6px 0 12px; color: #3c4a6b; font-weight: 700; }
.upload-progress div { display: flex; justify-content: space-between; gap: 12px; font-variant-numeric: tabular-nums; }
progress { appearance: none; display: block; width: 100%; height: 8px; border: 0; border-radius: 8px; overflow: hidden; background: #e8dccf; }
progress::-webkit-progress-bar { background: #e8dccf; }
progress::-webkit-progress-value { border-radius: 8px; background: #b7282e; transition: width .2s ease-out; }
progress::-moz-progress-bar { border-radius: 8px; background: #b7282e; }
@media (prefers-reduced-motion: reduce) { progress::-webkit-progress-value { transition: none; } }
</style>
