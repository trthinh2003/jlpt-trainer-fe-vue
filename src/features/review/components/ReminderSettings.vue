<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { ref } from 'vue'
import { useRequest } from '@/shared/api/useRequest'
import { reminderApi } from '../api/reminder.api'

const hours = Array.from({ length: 18 }, (_, index) => index + 5)
const available = ref(false)
const hour = ref<number | null>(null)
const loading = useRequest()
const saving = useRequest()
const message = ref('')

async function save(event: Event): Promise<void> {
  const select = event.target as HTMLSelectElement
  const next = select.value === '' ? null : Number(select.value)
  message.value = ''
  await saving.run(() => reminderApi.set(next), (reminder) => {
    hour.value = reminder.hour
    message.value = hour.value === null ? tr('Đã tắt nhắc ôn.') : tr('Sẽ nhắc lúc {0}:00 khi có thẻ đến hạn.', [hour.value])
  }, () => { select.value = String(hour.value ?? '') })
}

// The reminder is optional, so a failure here only leaves it hidden.
void loading.run((signal) => reminderApi.get(signal), (reminder) => {
  available.value = reminder.available
  hour.value = reminder.hour
})
</script>

<template>
  <section v-if="available || hour !== null" class="vocab-card reminder" :aria-label="tr('Nhắc ôn qua email')">
    <label for="review-reminder">{{ tr('Nhắc ôn qua email') }}</label>
    <select id="review-reminder" :value="hour ?? ''" :disabled="saving.loading" aria-describedby="review-reminder-note" @change="save">
      <option value="">{{ tr('Tắt') }}</option>
      <option v-for="item in hours" :key="item" :value="item">{{ item }}{{ tr(':00 mỗi ngày') }}</option>
    </select>
    <p id="review-reminder-note" :class="saving.error ? 'error' : 'muted'" role="status">
      {{ saving.error || message || tr('Giờ Việt Nam. Chỉ gửi vào ngày có thẻ đến hạn.') }}
    </p>
  </section>
</template>

<style scoped>
.reminder { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-bottom: 20px; padding-block: 14px; }
.reminder label { font-weight: 700; }
.reminder select { width: auto; min-height: 40px; }
.reminder p { margin: 0; font-size: .875rem; }
</style>
