<script setup lang="ts">
import { ref } from 'vue'
import { getErrorMessage } from '@/shared/api/http'
import { authApi } from '../api/auth.api'
import type { SignInMethods } from '../types'
import ProviderMark from './ProviderMark.vue'

const props = defineProps<{ methods: SignInMethods }>()
const emit = defineEmits<{ changed: [methods: SignInMethods] }>()
const removing = ref('')
const errorMessage = ref('')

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
</script>

<template>
  <section class="linked" aria-labelledby="linked-title">
    <h2 id="linked-title">Đăng nhập nhanh</h2>
    <ul>
      <li v-for="provider in methods.providers" :key="provider">
        <ProviderMark :provider="provider" />
        <span>{{ provider }}</span>
        <button
          v-if="methods.hasPassword || methods.providers.length > 1" class="text-button danger" type="button"
          :disabled="!!removing" :aria-label="`Gỡ ${provider}`" @click="unlink(provider)"
        >{{ removing === provider ? 'Đang gỡ…' : 'Gỡ' }}</button>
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
