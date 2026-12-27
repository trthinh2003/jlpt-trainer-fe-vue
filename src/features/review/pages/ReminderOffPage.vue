<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthLayout from '@/features/auth/components/AuthLayout.vue'
import { useRequest } from '@/shared/api/useRequest'
import { reminderApi } from '../api/reminder.api'

const route = useRoute()
const router = useRouter()
const token = new URLSearchParams(route.hash.slice(1)).get('token')
const validToken = token !== null && /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(token)
if (route.hash) void router.replace({ name: 'reminder-off' })

const stopping = useRequest()
const done = ref(false)

async function stop(): Promise<void> {
  if (stopping.loading || !validToken) return
  await stopping.run(() => reminderApi.stop(token), () => { done.value = true })
}
</script>

<template>
  <AuthLayout :title="tr('Tắt nhắc ôn')">
    <p v-if="!validToken" class="error" role="alert">{{ tr('Liên kết tắt nhắc ôn không hợp lệ.') }}</p>
    <p v-else-if="done" role="status">{{ tr('Đã tắt. Bạn sẽ không nhận email nhắc ôn nữa.') }}</p>
    <template v-else>
      <p>{{ tr('Ngừng gửi email nhắc ôn tới địa chỉ này?') }}</p>
      <p v-if="stopping.error" class="error" role="alert">{{ stopping.error }}</p>
      <button class="primary-button" type="button" :disabled="stopping.loading" @click="stop">{{ stopping.loading ? tr('Đang tắt…') : tr('Tắt nhắc ôn') }}</button>
    </template>
  </AuthLayout>
</template>
