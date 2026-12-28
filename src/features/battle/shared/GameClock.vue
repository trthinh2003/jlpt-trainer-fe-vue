<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { clock } from './limit'
defineProps<{ seconds: number }>()
</script>

<template>
  <b v-if="seconds === Infinity" class="endless" role="img" :aria-label="tr('Không tính giờ')">∞</b>
  <b v-else>{{ clock(seconds) }}</b>
</template>

<style scoped>
.endless { font-size:1.7em; line-height:1 }
</style>
