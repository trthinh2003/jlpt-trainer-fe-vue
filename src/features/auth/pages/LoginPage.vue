<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authApi } from '../api/auth.api'
import AuthLayout from '../components/AuthLayout.vue'
import ExternalSignIn from '../components/ExternalSignIn.vue'
import { returnPath } from '../external'
import { setSession } from '../store/session'
import { isValidEmail } from '../validation'
import { getErrorSource } from '@/shared/api/http'

const router = useRouter()
const route = useRoute()
const form = reactive({ email: '', password: '' })
const submitted = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
/** The page that was asked for, when it needs an account. */
const wanted = computed(() => typeof route.query.redirect === 'string' ? router.resolve(returnPath(route.query.redirect)).meta.title : undefined)

async function onSubmit(): Promise<void> {
  if (isSubmitting.value) return
  submitted.value = true
  errorMessage.value = ''
  if (!isValidEmail(form.email) || !form.password.trim()) return

  isSubmitting.value = true
  try {
    const result = await authApi.login({ email: form.email.trim(), password: form.password })
    setSession(result)
    await router.replace(returnPath(route.query.redirect))
  } catch (error) {
    errorMessage.value = getErrorSource(error)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <AuthLayout :title="tr('Đăng nhập')" stamp="験">
    <p v-if="route.query.passwordChanged === '1'" class="muted" role="status">
      {{ tr('Đã đổi mật khẩu. Vui lòng đăng nhập lại bằng mật khẩu mới.') }}
    </p>
    <p v-else-if="wanted" class="muted">{{ tr('Đăng nhập để mở hết phần “{0}” và lưu kết quả học. Tạo tài khoản không mất phí.', [tr(wanted)]) }}</p>
    <form novalidate @submit.prevent="onSubmit">
      <div class="field">
        <label for="email">Email</label>
        <input id="email" v-model="form.email" type="email" autocomplete="email" />
        <small v-if="submitted && !isValidEmail(form.email)" class="error">{{ tr('Email không hợp lệ.') }}</small>
      </div>
      <div class="field">
        <label for="password">{{ tr('Mật khẩu') }}</label>
        <input id="password" v-model="form.password" type="password" autocomplete="current-password" />
        <small v-if="submitted && !form.password.trim()" class="error">{{ tr('Vui lòng nhập mật khẩu.') }}</small>
      </div>
      <p v-if="errorMessage" class="error" role="alert">{{ tr(errorMessage) }}</p>
      <RouterLink class="text-button" :to="{ name: 'forgot-password' }">{{ tr('Quên mật khẩu?') }}</RouterLink>
      <button class="primary-button" type="submit" :disabled="isSubmitting">
        {{ isSubmitting ? tr('Đang đăng nhập...') : tr('Đăng nhập') }}
      </button>
    </form>
    <ExternalSignIn />
    <p class="switch-link">{{ tr('Chưa có tài khoản?') }} <RouterLink :to="{ name: 'register', query: route.query.redirect ? { redirect: route.query.redirect } : {} }">{{ tr('Đăng ký ngay') }}</RouterLink></p>
  </AuthLayout>
</template>
