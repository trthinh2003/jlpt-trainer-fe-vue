<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getErrorMessage } from '@/shared/api/http'
import AppLoading from '@/shared/components/AppLoading.vue'
import { authApi } from '../api/auth.api'
import AuthLayout from '../components/AuthLayout.vue'
import { providerNames, returnPath, takeAttempt, type ProviderSlug } from '../external'
import { setSession } from '../store/session'
import type { AuthResult, ExternalLinkOffer } from '../types'

const props = defineProps<{ provider: ProviderSlug }>()
const router = useRouter()
const { code, state, error } = useRoute().query
const name = providerNames[props.provider]
const attempt = takeAttempt(props.provider, state)
const connecting = !!attempt?.connect
const offer = ref<ExternalLinkOffer>()
const password = ref('')
const busy = ref(false)
const errorMessage = ref('')

function enter(session: AuthResult): Promise<unknown> {
  setSession(session)
  return router.replace(returnPath(attempt?.redirect))
}

async function finish(): Promise<void> {
  if (error === 'access_denied') errorMessage.value = connecting ? `Bạn đã hủy gắn ${name}.` : `Bạn đã hủy đăng nhập bằng ${name}.`
  else if (!attempt || typeof code !== 'string') errorMessage.value = 'Phiên đăng nhập này không còn hiệu lực. Hãy thử lại.'
  if (errorMessage.value || !attempt || typeof code !== 'string') return

  try {
    const { session, link } = connecting
      ? await authApi.connectExternal(props.provider, code, attempt.verifier)
      : await authApi.signInExternally(props.provider, code, attempt.verifier)
    if (session) await enter(session)
    else offer.value = link ?? undefined
  } catch (cause) {
    errorMessage.value = getErrorMessage(cause)
  }
}

async function link(): Promise<void> {
  if (busy.value || !offer.value) return
  errorMessage.value = password.value ? '' : 'Vui lòng nhập mật khẩu.'
  if (errorMessage.value) return
  busy.value = true
  try {
    await enter(await authApi.linkExternal(offer.value.ticket, password.value))
  } catch (cause) {
    errorMessage.value = getErrorMessage(cause)
  } finally {
    busy.value = false
  }
}

// The code works once, so it does not stay in the address bar or the history.
void router.replace({ name: 'external-callback', params: { provider: props.provider } }).then(finish)
</script>

<template>
  <AuthLayout :title="offer || connecting ? `Gắn ${name}` : `Đăng nhập bằng ${name}`" stamp="験">
    <form v-if="offer" novalidate @submit.prevent="link">
      <p v-if="connecting">Nhập mật khẩu của <strong>{{ offer.email }}</strong> một lần để lần sau vào thẳng bằng {{ name }}.</p>
      <p v-else><strong>{{ offer.email }}</strong> đã có tài khoản. Nhập mật khẩu của tài khoản đó một lần để lần sau vào thẳng bằng {{ name }}.</p>
      <input type="hidden" name="username" autocomplete="username" :value="offer.email" />
      <div class="field">
        <label for="link-password">Mật khẩu</label>
        <input id="link-password" v-model="password" type="password" autocomplete="current-password" />
      </div>
      <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
      <RouterLink class="text-button" :to="{ name: 'forgot-password' }">Quên mật khẩu?</RouterLink>
      <button class="primary-button" type="submit" :disabled="busy">{{ busy ? 'Đang gắn…' : connecting ? `Gắn ${name}` : 'Gắn và đăng nhập' }}</button>
    </form>
    <p v-else-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
    <AppLoading v-else :label="connecting ? `Đang gắn ${name}…` : 'Đang đăng nhập…'" />
    <p v-if="offer || errorMessage" class="switch-link">
      <RouterLink v-if="connecting" :to="{ name: 'change-password' }">Về trang tài khoản</RouterLink>
      <RouterLink v-else :to="{ name: 'login' }">Về trang đăng nhập</RouterLink>
    </p>
  </AuthLayout>
</template>
