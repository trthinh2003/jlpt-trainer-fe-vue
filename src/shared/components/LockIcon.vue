<script setup lang="ts">
import { tr } from '@/shared/i18n'
</script>

<template>
  <svg class="lock" viewBox="0 0 16 16" width="14" height="14" role="img" :aria-label="tr('cần đăng nhập')"
    fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4.2 7.2h7.6a1 1 0 0 1 1 1v4.6a1 1 0 0 1-1 1H4.2a1 1 0 0 1-1-1V8.2a1 1 0 0 1 1-1zM5.2 7.2V5a2.8 2.8 0 0 1 5.6 0v2.2" />
  </svg>
</template>

<style scoped>
.lock { flex: none; vertical-align: -1px; opacity: .75; }
</style>
