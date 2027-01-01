<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { useFullscreen } from '@/shared/fullscreen'

const { full, toggle } = useFullscreen()
</script>

<template>
  <button type="button" :aria-label="tr('Toàn màn hình')" :title="tr('Toàn màn hình')" :aria-pressed="full" @click="toggle">
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path :d="full ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'" />
    </svg>
  </button>
</template>

<style scoped>
button { display:inline-flex; align-items:center; justify-content:center; min-width:44px }
</style>
