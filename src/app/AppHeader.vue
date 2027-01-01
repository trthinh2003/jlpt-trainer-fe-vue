<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSession } from '@/features/auth/store/session'
import { catalog } from '@/features/catalog/types'
import LanguageSettings from '@/shared/components/LanguageSettings.vue'
import LockIcon from '@/shared/components/LockIcon.vue'
import { tr } from '@/shared/i18n'
import AccountMenu from './AccountMenu.vue'
import { isLocked } from './router'

const { isAuthenticated } = useSession()
const sections = [
  { section: 'path', to: { name: 'current-path' }, get label() { return tr('Lộ trình') },
    icon: 'M6 20h9a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h9M6 20m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M18 6m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0' },
  { section: 'catalog', to: { name: 'vocabs' }, get label() { return tr('Học liệu') },
    icon: 'M12 6.5C10 5 7 4.5 3.5 5v13.5C7 18 10 18.5 12 20c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zm0 0V20' },
  { section: 'practice', get to() { return { name: isAuthenticated.value ? 'review' : 'kaiwa' } }, get label() { return tr('Luyện tập') },
    icon: 'M7 8.5h10.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM7.5 5.5h9.5M9.5 2.8h5.5M9.5 14.5l2 2 3.5-4' },
  { section: 'games', to: { name: 'battle' }, get label() { return tr('Trò chơi') },
    icon: 'M7.5 7h9A4.5 4.5 0 0 1 21 11.5l.6 4.3a2.6 2.6 0 0 1-4.7 1.8L15.5 15.5h-7l-1.4 2.1a2.6 2.6 0 0 1-4.7-1.8L3 11.5A4.5 4.5 0 0 1 7.5 7zM8 9.8v3.4M6.3 11.5h3.4M15 10.5h.01M17.2 12.5h.01' },
  { section: 'dashboard', to: { name: 'dashboard' }, get label() { return tr('Tiến độ') },
    icon: 'M4 20h16M6.5 16.5v-5M12 16.5V5M17.5 16.5V9' },
]
const route = useRoute()
/** A guest comes back to the page they were reading. */
const signIn = computed(() => ({ name: 'login', query: route.name === 'home' ? {} : { redirect: route.fullPath } }))
const tabs = computed(() => {
  if (route.meta.section === 'practice') {
    return { label: tr('Luyện tập'), items: [
      { route: 'review', label: tr('Thẻ đến hạn') },
      { route: 'study-cards', label: tr('Bộ ôn cá nhân') },
      { route: 'mock-tests', label: tr('Bài luyện') },
      { route: 'kaiwa', label: tr('Hội thoại') },
    ] }
  }
  if (route.meta.section === 'catalog') {
    return { label: tr('Kho học liệu'), items: [
      ...Object.values(catalog),
      { route: 'video-lessons', label: tr('Bài học video') },
      { route: 'audio-lessons', label: tr('Học qua audio') },
    ] }
  }
  return undefined
})
</script>

<template>
  <header class="app-header">
    <RouterLink class="brand" :to="{ name: 'home' }">
      <img src="/jlpt-mark.svg" width="32" height="32" alt="" />
      <span>JLPT Trainer</span>
    </RouterLink>
    <nav class="main-navigation" :aria-label="tr('Điều hướng chính')">
      <RouterLink v-for="item in sections" :key="item.section" :to="item.to" :class="{ active: route.meta.section === item.section }">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"
          stroke-linecap="round" stroke-linejoin="round"><path :d="item.icon" /></svg>
        <span>{{ item.label }} <LockIcon v-if="isLocked(item.to)" /></span>
      </RouterLink>
    </nav>
    <div class="account">
      <LanguageSettings />
      <AccountMenu v-if="isAuthenticated" />
      <RouterLink v-else class="sign-in" :to="signIn">{{ tr('Đăng nhập') }}</RouterLink>
    </div>
  </header>
  <nav v-if="tabs" class="section-tabs" :aria-label="tabs.label">
    <RouterLink v-for="tab in tabs.items" :key="tab.route" :to="{ name: tab.route }">{{ tab.label }} <LockIcon v-if="isLocked({ name: tab.route })" /></RouterLink>
  </nav>
</template>

<style scoped>
.brand { text-decoration: none; white-space: nowrap; }
.main-navigation { display: flex; gap: 4px; }
.main-navigation a { padding: 9px 14px; border-radius: 20px; font-weight: 700; text-decoration: none; white-space: nowrap; }
.main-navigation a:hover { background: #efe7d8; }
.main-navigation a.active { background: #b7282e; color: #fff; }
.main-navigation a > svg { display: none; }
.sign-in { padding: 9px 16px; border-radius: 20px; background: #1e2a4a; color: #fff8ec; font-size: 14px; font-weight: 700; text-decoration: none; white-space: nowrap; }
.sign-in:hover { background: #3c4a6b; }
.app-header { flex-wrap: nowrap; }
.account { gap: 8px; }
.section-tabs { display: flex; gap: 6px 24px; padding: 0 max(24px, calc((100vw - 1052px) / 2)); overflow-x: auto; scrollbar-width: none; background: #f7f2e7; border-bottom: 1px solid #1e2a4a1a; }
.section-tabs a { padding: 12px 0 9px; border-bottom: 3px solid transparent; text-decoration: none; white-space: nowrap; font-size: .95rem; }
.section-tabs a:hover { border-color: #cbbfae; }
.section-tabs .router-link-active { border-color: #b7282e; color: #b7282e; font-weight: 700; }
a:focus-visible { outline: 2px solid #1e2a4a; outline-offset: -2px; }
@media (max-width: 860px) {
  .main-navigation {
    position: fixed; z-index: 20; inset: auto 0 0; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 0;
    padding: 4px 4px calc(4px + env(safe-area-inset-bottom)); border-top: 1px solid #1e2a4a26; background: #faf8f2;
  }
  .main-navigation a { display: grid; justify-items: center; gap: 2px; padding: 6px 0; border-radius: 12px; font-size: 12px; color: #5d594d; }
  .main-navigation a:hover { background: none; }
  .main-navigation a.active { background: #fbe9e2; color: #b7282e; }
  .main-navigation a > svg { display: block; }
  .section-tabs { gap: 6px 18px; padding: 0 16px; }
}
@media (max-width: 360px) { .app-header { padding: 12px 14px; gap: 8px; } .brand { gap: 8px; font-size: 16px; } }
</style>

<style>
/* Room for the navigation fixed to the bottom. */
@media (max-width: 860px) { body:has(.main-navigation) { padding-bottom: calc(66px + env(safe-area-inset-bottom)); } }
</style>
