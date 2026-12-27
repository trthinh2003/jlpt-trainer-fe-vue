<script setup lang="ts">
import { computed, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { clearSession, useSession } from '@/features/auth/store/session'
import { useDropdown } from '@/shared/components/useDropdown'
import { tr } from '@/shared/i18n'

const { open, escape } = useDropdown(useTemplateRef<HTMLElement>('root'), useTemplateRef<HTMLElement>('button'))
const { currentUser } = useSession()
const name = computed(() => currentUser.value?.displayName ?? '')
const router = useRouter()
const route = useRoute()
watch(() => route.fullPath, () => { open.value = false })

async function logout(): Promise<void> {
  clearSession()
  await router.replace({ name: 'login' })
}
</script>

<template>
  <div ref="root" class="account-menu" @keydown.esc="escape">
    <button ref="button" class="toggle" type="button" :aria-label="tr('Tài khoản {0}', [name])" :aria-expanded="open" @click="open = !open">
      <span class="initial" aria-hidden="true">{{ [...name.trim()][0]?.toUpperCase() ?? '?' }}</span>
      <span class="name">{{ name }}</span>
      <svg class="arrow" viewBox="0 0 12 8" width="12" height="8" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1.5 1.5 6 6l4.5-4.5" /></svg>
    </button>
    <div v-if="open" class="panel">
      <b>{{ name }}</b>
      <RouterLink :to="{ name: 'onboarding' }">{{ tr('Quiz đầu vào') }}</RouterLink>
      <RouterLink :to="{ name: 'change-password' }">{{ tr('Đổi mật khẩu') }}</RouterLink>
      <RouterLink :to="{ name: 'credits' }">{{ tr('Ghi công') }}</RouterLink>
      <button type="button" @click="logout">{{ tr('Đăng xuất') }}</button>
    </div>
  </div>
</template>

<style scoped>
.account-menu { position: relative; font-size: 14px; font-weight: 700; }
button { border: 0; background: none; color: inherit; font-weight: 700; }
.toggle { display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 3px 10px 3px 4px; border-radius: 22px; }
.toggle:is(:hover, [aria-expanded=true]) { background: #efe7d8; }
.initial { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 50%; background: #1e2a4a; color: #fff8ec; }
.name { max-width: 130px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.panel { position: absolute; z-index: 30; right: 0; top: calc(100% + 6px); display: grid; width: min(240px, 80vw); padding: 8px; border: 1px solid #d9d2c4; border-radius: 12px; background: #fffdf8; box-shadow: 0 10px 28px #1e2a4a22; }
.panel b { padding: 8px 12px; border-bottom: 1px solid #ece4d5; margin-bottom: 4px; overflow-wrap: anywhere; }
.panel :is(a, button) { display: flex; align-items: center; min-height: 44px; padding: 8px 12px; border-radius: 8px; text-align: left; text-decoration: none; }
.panel :is(a, button):hover { background: #f3eee4; }
.panel button { color: #b7282e; }
:is(a, button):focus-visible { outline: 2px solid #1e2a4a; outline-offset: 1px; }
@media (max-width: 1040px) { .name, .arrow { display: none; } .toggle { padding: 3px 4px; } }
</style>
