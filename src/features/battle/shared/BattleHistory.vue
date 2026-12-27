<script setup lang="ts">
import { formatLocale, tr } from '@/shared/i18n'
import { ref } from 'vue'
import { useRequest } from '@/shared/api/useRequest'
import { battleApi, type ServerBattle } from './battle.api'

defineProps<{ disabled: boolean }>()
defineEmits<{ open: [id: string] }>()
const list = useRequest()
const rows = ref<ServerBattle[]>([])
const page = ref(1)
const labels = { get won() { return tr('Thắng') }, get lost() { return tr('Thua') }, get timeout() { return tr('Hết giờ') }, get playing() { return tr('Chơi tiếp') }, get completed() { return tr('Hoàn thành') } }

function load(number: number) {
  return list.run((signal) => battleApi(signal).history(number), (found) => {
    rows.value = found
    page.value = number
  })
}
</script>

<template>
  <details @toggle="($event.target as HTMLDetailsElement).open && load(1)">
    <summary>{{ tr('Lịch sử đấu N5–N3') }}</summary>
    <p v-if="list.loading">{{ tr('Đang tải…') }}</p>
    <p v-else-if="list.error" role="alert">{{ list.error }}</p>
    <p v-else-if="!rows.length">{{ tr('Chưa có trận đấu ở trang này.') }}</p>
    <button v-for="row in rows" :key="row.id" :disabled="disabled || list.loading" @click="$emit('open',row.id)">
      <b>N{{ row.level }}{{ row.dueOnly ? tr(' · Ôn') : '' }}</b> {{ new Date(row.startedAt).toLocaleString(formatLocale) }}
      <strong>{{ labels[row.phase] }} ›</strong>
    </button>
    <nav v-if="page > 1 || rows.length === 10" :aria-label="tr('Trang lịch sử')">
      <button :disabled="page===1 || list.loading" @click="load(page-1)">{{ tr('Trước') }}</button>
      {{ page }}
      <button :disabled="rows.length < 10 || list.loading" @click="load(page+1)">{{ tr('Sau') }}</button>
    </nav>
  </details>
</template>

<style scoped>
details { padding:12px 16px; background:#fffdf7; margin-top:12px; border-radius:16px }
summary { cursor:pointer; padding:8px; font-weight:bold }
button, nav { display:flex; align-items:center; justify-content:space-between; gap:8px }
button { color:#352b47; border:0; border-top:1px solid #eee4d6; background:none; width:100%; min-height:46px; font-size:14px }
button:disabled { opacity:.55 }
strong { color:#146653 }
nav button { width:auto }
</style>
