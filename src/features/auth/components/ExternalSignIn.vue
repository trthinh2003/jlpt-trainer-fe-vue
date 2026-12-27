<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import { useRequest } from '@/shared/api/useRequest'
import { authApi } from '../api/auth.api'
import { beginExternalSignIn, canSignInExternally, returnPath, type ExternalOption } from '../external'
import ProviderMark from './ProviderMark.vue'

const route = useRoute()
const options = shallowRef<ExternalOption[]>([])
const leaving = ref(false)
const failed = ref(false)
const lookup = useRequest()

async function start(option: ExternalOption): Promise<void> {
  if (leaving.value) return
  leaving.value = true
  failed.value = false
  try {
    window.location.assign(await beginExternalSignIn(option, returnPath(route.query.redirect)))
  } catch {
    failed.value = true
    leaving.value = false
  }
}

// Going back from the provider can restore this page as it was left.
const restored = (event: PageTransitionEvent) => { if (event.persisted) leaving.value = false }

onMounted(() => {
  window.addEventListener('pageshow', restored)
  // Without the list, the password form still works.
  if (canSignInExternally()) void lookup.run((signal) => authApi.externalOptions(signal), (found) => { options.value = found })
})
onUnmounted(() => window.removeEventListener('pageshow', restored))
</script>

<template>
  <div v-if="options.length" class="external">
    <p class="or"><span>{{ tr('hoặc') }}</span></p>
    <button v-for="option in options" :key="option.provider" type="button" :disabled="leaving" @click="start(option)">
      <ProviderMark :provider="option.provider" />
      {{ tr('Tiếp tục với') }} {{ option.provider }}
    </button>
    <p v-if="failed" class="error" role="alert">{{ tr('Trình duyệt đang chặn bộ nhớ tạm nên chưa đăng nhập được bằng cách này.') }}</p>
  </div>
</template>

<style scoped>
.external { display: grid; gap: 10px; margin-top: 20px; }
.or { display: flex; align-items: center; gap: 12px; margin: 0 0 4px; color: #6b6558; font-size: 12px; }
.or::before, .or::after { content: ''; flex: 1; border-top: 1px solid rgba(30, 42, 74, .15); }
button {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  min-height: 44px; padding: 10px 16px;
  color: #1f2328; background: #fff; border: 1px solid rgba(30, 42, 74, .25);
  font: inherit; font-size: 14px; font-weight: 600; cursor: pointer;
}
button:hover:not(:disabled) { border-color: #1e2a4a; }
button:focus-visible { outline: 2px solid #1e2a4a; outline-offset: 2px; }
button:disabled { opacity: .6; cursor: default; }
</style>
