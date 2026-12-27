<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { onUnmounted, ref } from 'vue'
import { getErrorMessage } from '@/shared/api/http'
import { reminderApi } from '../api/reminder.api'

const hours = Array.from({ length: 18 }, (_, index) => index + 5)
const available = ref(false)
const hour = ref<number | null>(null)
const saving = ref(false)
const message = ref('')
const failed = ref(false)
const loadRequest = new AbortController()

async function load(): Promise<void> {
  try {
    const reminder = await reminderApi.get(loadRequest.signal)
    available.value = reminder.available
    hour.value = reminder.hour
  } catch {
    // The reminder is optional, so the page stays usable without it.
  }
}

async function save(event: Event): Promise<void> {
  const select = event.target as HTMLSelectElement
  const next = select.value === '' ? null : Number(select.value)
  saving.value = true
  failed.value = false
  message.value = ''
  try {
    hour.value = (await reminderApi.set(next)).hour
    message.value = hour.value === null ? tr('Đã tắt nhắc ôn.') : tr('Sẽ nhắc lúc {0}:00 khi có thẻ đến hạn.', [hour.value])
  } catch (error) {
    select.value = String(hour.value ?? '')
    failed.value = true
    message.value = getErrorMessage(error)
  } finally {
    saving.value = false
  }
}

onUnmounted(() => loadRequest.abort())
void load()
</script>

<template>
  <section v-if="available || hour !== null" class="vocab-card reminder" :aria-label="tr('Nhắc ôn qua email')">
    <label for="review-reminder">{{ tr('Nhắc ôn qua email') }}</label>
    <select id="review-reminder" :value="hour ?? ''" :disabled="saving" aria-describedby="review-reminder-note" @change="save">
      <option value="">{{ tr('Tắt') }}</option>
      <option v-for="item in hours" :key="item" :value="item">{{ item }}{{ tr(':00 mỗi ngày') }}</option>
    </select>
    <p id="review-reminder-note" :class="failed ? 'error' : 'muted'" role="status">
      {{ message || tr('Giờ Việt Nam. Chỉ gửi vào ngày có thẻ đến hạn.') }}
    </p>
  </section>
</template>

<style scoped>
.reminder { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-bottom: 20px; padding-block: 14px; }
.reminder label { font-weight: 700; }
.reminder select { width: auto; min-height: 40px; }
.reminder p { margin: 0; font-size: .875rem; }
</style>
