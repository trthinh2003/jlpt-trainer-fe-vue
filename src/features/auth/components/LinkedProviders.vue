<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed, onUnmounted, ref, shallowRef } from 'vue'
import { useRequest } from '@/shared/api/useRequest'
import { authApi } from '../api/auth.api'
import { beginExternalSignIn, canSignInExternally, type ExternalOption } from '../external'
import type { SignInMethods } from '../types'
import ProviderMark from './ProviderMark.vue'

const props = defineProps<{ methods: SignInMethods }>()
const emit = defineEmits<{ changed: [methods: SignInMethods] }>()
const removing = ref('')
const leaving = ref(false)
const options = shallowRef<ExternalOption[]>([])
const lookup = useRequest()
const change = useRequest()
const available = computed(() => options.value.filter(({ provider }) => !props.methods.providers.includes(provider)))

async function connect(option: ExternalOption): Promise<void> {
  if (leaving.value) return
  leaving.value = true
  change.error = ''
  try {
    window.location.assign(await beginExternalSignIn(option, '/account/password', true))
  } catch {
    change.error = 'Trình duyệt đang chặn bộ nhớ tạm nên chưa gắn được.'
    leaving.value = false
  }
}

async function unlink(provider: SignInMethods['providers'][number]): Promise<void> {
  if (change.loading) return
  removing.value = provider
  await change.run(() => authApi.unlinkExternal(provider), () => {
    emit('changed', { ...props.methods, providers: props.methods.providers.filter(item => item !== provider) })
  })
}

// Going back from the provider can restore this page as it was left.
const restored = (event: PageTransitionEvent) => { if (event.persisted) leaving.value = false }
window.addEventListener('pageshow', restored)
onUnmounted(() => window.removeEventListener('pageshow', restored))
// Without the list, the linked providers can still be removed.
if (canSignInExternally()) void lookup.run((signal) => authApi.externalOptions(signal), (found) => { options.value = found })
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
          :disabled="change.loading" :aria-label="tr('Gỡ {0}', [provider])" @click="unlink(provider)"
        >{{ change.loading && removing === provider ? tr('Đang gỡ…') : tr('Gỡ') }}</button>
      </li>
      <li v-for="option in available" :key="option.provider">
        <ProviderMark :provider="option.provider" />
        <span>{{ option.provider }}</span>
        <button class="text-button" type="button" :disabled="leaving" :aria-label="tr('Gắn {0}', [option.provider])" @click="connect(option)">{{ tr('Gắn') }}</button>
      </li>
    </ul>
    <p v-if="change.error" class="error" role="alert">{{ change.error }}</p>
  </section>
</template>

<style scoped>
.linked { margin-top: 28px; padding-top: 20px; border-top: 1px solid rgba(30, 42, 74, .15); }
h2 { margin: 0 0 12px; font-size: 16px; }
ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; gap: 10px; }
li span { flex: 1; }
</style>
