<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getErrorSource } from '@/shared/api/http'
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
  if (error === 'access_denied') errorMessage.value = connecting ? tr('Bạn đã hủy gắn {0}.', [name]) : tr('Bạn đã hủy đăng nhập bằng {0}.', [name])
  else if (!attempt || typeof code !== 'string') errorMessage.value = tr('Phiên đăng nhập này không còn hiệu lực. Hãy thử lại.')
  if (errorMessage.value || !attempt || typeof code !== 'string') return

  try {
    const { session, link } = connecting
      ? await authApi.connectExternal(props.provider, code, attempt.verifier)
      : await authApi.signInExternally(props.provider, code, attempt.verifier)
    if (session) await enter(session)
    else offer.value = link ?? undefined
  } catch (cause) {
    errorMessage.value = getErrorSource(cause)
  }
}

async function link(): Promise<void> {
  if (busy.value || !offer.value) return
  errorMessage.value = password.value ? '' : tr('Vui lòng nhập mật khẩu.')
  if (errorMessage.value) return
  busy.value = true
  try {
    await enter(await authApi.linkExternal(offer.value.ticket, password.value))
  } catch (cause) {
    errorMessage.value = getErrorSource(cause)
  } finally {
    busy.value = false
  }
}

// The code works once, so it does not stay in the address bar or the history.
void router.replace({ name: 'external-callback', params: { provider: props.provider } }).then(finish)
</script>

<template>
  <AuthLayout :title="offer || connecting ? tr('Gắn {0}', [name]) : tr('Đăng nhập bằng {0}', [name])" stamp="験">
    <form v-if="offer" novalidate @submit.prevent="link">
      <p v-if="connecting">{{ tr('Nhập mật khẩu của') }} <strong>{{ offer.email }}</strong> {{ tr('một lần để lần sau vào thẳng bằng') }} {{ name }}.</p>
      <p v-else><strong>{{ offer.email }}</strong> {{ tr('đã có tài khoản. Nhập mật khẩu của tài khoản đó một lần để lần sau vào thẳng bằng') }} {{ name }}.</p>
      <input type="hidden" name="username" autocomplete="username" :value="offer.email" />
      <div class="field">
        <label for="link-password">{{ tr('Mật khẩu') }}</label>
        <input id="link-password" v-model="password" type="password" autocomplete="current-password" />
      </div>
      <p v-if="errorMessage" class="error" role="alert">{{ tr(errorMessage) }}</p>
      <RouterLink class="text-button" :to="{ name: 'forgot-password' }">{{ tr('Quên mật khẩu?') }}</RouterLink>
      <button class="primary-button" type="submit" :disabled="busy">{{ busy ? tr('Đang gắn…') : connecting ? tr('Gắn {0}', [name]) : tr('Gắn và đăng nhập') }}</button>
    </form>
    <p v-else-if="errorMessage" class="error" role="alert">{{ tr(errorMessage) }}</p>
    <AppLoading v-else :label="connecting ? tr('Đang gắn {0}…', [name]) : tr('Đang đăng nhập…')" />
    <p v-if="offer || errorMessage" class="switch-link">
      <RouterLink v-if="connecting" :to="{ name: 'change-password' }">{{ tr('Về trang tài khoản') }}</RouterLink>
      <RouterLink v-else :to="{ name: 'login' }">{{ tr('Về trang đăng nhập') }}</RouterLink>
    </p>
  </AuthLayout>
</template>
