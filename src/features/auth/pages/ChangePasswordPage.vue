<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed, onMounted, onUnmounted, reactive, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { getErrorSource } from '@/shared/api/http'
import AppLoading from '@/shared/components/AppLoading.vue'
import { authApi } from '../api/auth.api'
import AuthLayout from '../components/AuthLayout.vue'
import LinkedProviders from '../components/LinkedProviders.vue'
import { clearSession } from '../store/session'
import type { SignInMethods } from '../types'
import { isValidNewPassword, newPasswordHelp } from '../validation'

const router = useRouter()
const form = reactive({ currentPassword: '', newPassword: '', confirmation: '' })
const submitted = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const methods = shallowRef<SignInMethods>()
const request = new AbortController()

const currentPasswordMissing = computed(() => !form.currentPassword.trim())
const newPasswordError = computed(() => {
  if (!isValidNewPassword(form.newPassword)) return tr(newPasswordHelp)
  return form.newPassword === form.currentPassword ? tr('Mật khẩu mới phải khác mật khẩu hiện tại.') : ''
})
const confirmationInvalid = computed(() => !form.confirmation || form.confirmation !== form.newPassword)

async function onSubmit(): Promise<void> {
  if (isSubmitting.value) return
  submitted.value = true
  errorMessage.value = ''
  if (currentPasswordMissing.value || newPasswordError.value || confirmationInvalid.value) return

  isSubmitting.value = true
  try {
    await authApi.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword })
    Object.assign(form, { currentPassword: '', newPassword: '', confirmation: '' })
    clearSession()
    await router.replace({ name: 'login', query: { passwordChanged: '1' } })
  } catch (error) {
    errorMessage.value = getErrorSource(error)
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  try {
    methods.value = await authApi.signInMethods(request.signal)
  } catch {
    methods.value = { hasPassword: true, providers: [] }
  }
})
onUnmounted(() => request.abort())
</script>

<template>
  <AuthLayout :title="tr('Đổi mật khẩu')">
    <AppLoading v-if="!methods" :label="tr('Đang tải…')" />
    <p v-else-if="!methods.hasPassword">
      {{ tr('Tài khoản này chưa có mật khẩu. Muốn đặt thêm, dùng') }}
      <RouterLink :to="{ name: 'forgot-password' }">{{ tr('Quên mật khẩu') }}</RouterLink> {{ tr('để nhận liên kết qua email.') }}
    </p>
    <form v-else novalidate @submit.prevent="onSubmit">
      <div class="field">
        <label for="current-password">{{ tr('Mật khẩu hiện tại') }}</label>
        <input
          id="current-password" v-model="form.currentPassword" type="password" autocomplete="current-password"
          :aria-invalid="submitted && currentPasswordMissing"
          :aria-describedby="submitted && currentPasswordMissing ? 'current-password-error' : undefined"
        />
        <small v-if="submitted && currentPasswordMissing" id="current-password-error" class="error">
          {{ tr('Vui lòng nhập mật khẩu hiện tại.') }}
        </small>
      </div>
      <div class="field">
        <label for="new-password">{{ tr('Mật khẩu mới') }}</label>
        <input
          id="new-password" v-model="form.newPassword" type="password" autocomplete="new-password"
          :aria-invalid="submitted && !!newPasswordError" aria-describedby="new-password-help"
        />
        <small id="new-password-help" :class="submitted && newPasswordError ? 'error' : 'muted'">
          {{ (submitted && newPasswordError) || tr(newPasswordHelp) }}
        </small>
      </div>
      <div class="field">
        <label for="confirm-password">{{ tr('Xác nhận mật khẩu mới') }}</label>
        <input
          id="confirm-password" v-model="form.confirmation" type="password" autocomplete="new-password"
          :aria-invalid="submitted && confirmationInvalid"
          :aria-describedby="submitted && confirmationInvalid ? 'confirm-password-error' : undefined"
        />
        <small v-if="submitted && confirmationInvalid" id="confirm-password-error" class="error">
          {{ tr('Xác nhận mật khẩu mới chưa khớp.') }}
        </small>
      </div>
      <p v-if="errorMessage" class="error" role="alert">{{ tr(errorMessage) }}</p>
      <button class="primary-button" type="submit" :disabled="isSubmitting">
        {{ isSubmitting ? tr('Đang lưu...') : tr('Lưu mật khẩu mới') }}
      </button>
    </form>
    <LinkedProviders v-if="methods" :methods="methods" @changed="methods = $event" />
    <p class="switch-link"><RouterLink :to="{ name: 'vocabs' }">{{ tr('Về kho từ vựng') }}</RouterLink></p>
  </AuthLayout>
</template>
