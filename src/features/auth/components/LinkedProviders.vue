<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed, onUnmounted, ref, shallowRef } from 'vue'
import { getErrorMessage } from '@/shared/api/http'
import { authApi } from '../api/auth.api'
import { beginExternalSignIn, canSignInExternally, type ExternalOption } from '../external'
import type { SignInMethods } from '../types'
import ProviderMark from './ProviderMark.vue'

const props = defineProps<{ methods: SignInMethods }>()
const emit = defineEmits<{ changed: [methods: SignInMethods] }>()
const removing = ref('')
const leaving = ref(false)
const options = shallowRef<ExternalOption[]>([])
const request = new AbortController()
const available = computed(() => options.value.filter(({ provider }) => !props.methods.providers.includes(provider)))
const errorMessage = ref('')

async function connect(option: ExternalOption): Promise<void> {
  if (leaving.value) return
  leaving.value = true
  errorMessage.value = ''
  try {
    window.location.assign(await beginExternalSignIn(option, '/account/password', true))
  } catch {
    errorMessage.value = tr('Trình duyệt đang chặn bộ nhớ tạm nên chưa gắn được.')
    leaving.value = false
  }
}

async function unlink(provider: SignInMethods['providers'][number]): Promise<void> {
  if (removing.value) return
  removing.value = provider
  errorMessage.value = ''
  try {
    await authApi.unlinkExternal(provider)
    emit('changed', { ...props.methods, providers: props.methods.providers.filter(item => item !== provider) })
  } catch (cause) {
    errorMessage.value = getErrorMessage(cause)
  } finally {
    removing.value = ''
  }
}

// Going back from the provider can restore this page as it was left.
const restored = (event: PageTransitionEvent) => { if (event.persisted) leaving.value = false }
window.addEventListener('pageshow', restored)
onUnmounted(() => {
  window.removeEventListener('pageshow', restored)
  request.abort()
})
if (canSignInExternally()) {
  // Without the list, the linked providers can still be removed.
  authApi.externalOptions(request.signal).then(list => { options.value = list }, () => {})
}
</script>

<template>
  <section v-if="methods.providers.length || available.length" class="linked" aria-labelledby="linked-title">
    <h2 id="linked-title">{{ tr('Đăng nhập nhanh') }}</h2>
    <ul>
      <li v-for="provider in methods.providers" :key="provider">
        <ProviderMark :provider="provider" />
        <span>{{ provider }}</span>
        <button
          v-if="methods.hasPassword || methods.providers.length > 1" class="text-button danger" type="button"
          :disabled="!!removing" :aria-label="tr('Gỡ {0}', [provider])" @click="unlink(provider)"
        >{{ removing === provider ? tr('Đang gỡ…') : tr('Gỡ') }}</button>
      </li>
      <li v-for="option in available" :key="option.provider">
        <ProviderMark :provider="option.provider" />
        <span>{{ option.provider }}</span>
        <button class="text-button" type="button" :disabled="leaving" :aria-label="tr('Gắn {0}', [option.provider])" @click="connect(option)">{{ tr('Gắn') }}</button>
      </li>
    </ul>
    <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
  </section>
</template>

<style scoped>
.linked { margin-top: 28px; padding-top: 20px; border-top: 1px solid rgba(30, 42, 74, .15); }
h2 { margin: 0 0 12px; font-size: 16px; }
ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; gap: 10px; }
li span { flex: 1; }
</style>
