<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { limits, useLimit } from './limit'
defineProps<{ busy: boolean; note: string }>()
const limit = useLimit()
</script>

<template>
  <label>
    {{ tr('Thời gian') }}
    <select v-model="limit" :disabled="busy">
      <option :value="null">{{ tr('Sinh tồn, không tính giờ') }}</option>
      <option v-for="n in limits" :key="n" :value="n">{{ n === 60 ? tr('1 phút') : tr('{0} phút', [n / 60]) }}</option>
    </select>
  </label>
  <small>{{ limit ? note : tr('Chơi tới khi có người ngã.') }}</small>
</template>

<style scoped>
label { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:4px 10px; font-weight:700 }
select { min-height:44px; max-width:100%; padding:0 10px; font:inherit; font-weight:400; color:#302643; background:white; border:1px solid #d7cdbd; border-radius:12px }
small { display:block }
</style>
