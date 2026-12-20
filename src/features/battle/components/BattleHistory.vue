<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { getErrorMessage } from '@/shared/api/http'
import { battleApi, type ServerBattle } from '../api/battle.api'

defineProps<{ disabled: boolean }>()
defineEmits<{ open: [id: string] }>()
const abort = new AbortController()
const api = battleApi(abort.signal)
const rows = ref<ServerBattle[]>([])
const page = ref(1)
const error = ref('')
const loading = ref(false)
const labels = { won: 'Thắng', lost: 'Thua', timeout: 'Hết giờ', playing: 'Chơi tiếp', completed: 'Hoàn thành' }
onUnmounted(() => abort.abort())

async function load(number: number) {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    rows.value = await api.history(number)
    page.value = number
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <details @toggle="($event.target as HTMLDetailsElement).open && load(1)">
    <summary>Lịch sử đấu N5–N3</summary>
    <p v-if="loading">Đang tải…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <p v-else-if="!rows.length">Chưa có trận đấu ở trang này.</p>
    <button v-for="row in rows" :key="row.id" :disabled="disabled || loading" @click="$emit('open',row.id)">
      <b>N{{ row.level }}{{ row.dueOnly ? ' · Ôn' : '' }}</b> {{ new Date(row.startedAt).toLocaleString('vi-VN') }}
      <strong>{{ labels[row.phase] }} ›</strong>
    </button>
    <nav v-if="page > 1 || rows.length === 10" aria-label="Trang lịch sử">
      <button :disabled="page===1 || loading" @click="load(page-1)">Trước</button>
      {{ page }}
      <button :disabled="rows.length < 10 || loading" @click="load(page+1)">Sau</button>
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
