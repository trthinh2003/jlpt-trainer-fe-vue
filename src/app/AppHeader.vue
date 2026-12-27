<script setup lang="ts">
import LanguageSettings from '@/shared/components/LanguageSettings.vue'
import { tr } from '@/shared/i18n'
import { useRoute, useRouter } from 'vue-router'
import { clearSession, useSession } from '@/features/auth/store/session'

const sections = [
  { section: 'beginner', route: 'beginner', get label() { return tr('Lộ trình N5') } },
  { section: 'catalog', route: 'vocabs', get label() { return tr('Kho học liệu') } },
  { section: 'review', route: 'review', get label() { return tr('Ôn tập') } },
  { section: 'quiz', route: 'mock-tests', get label() { return tr('Bài luyện') } },
  { section: 'dashboard', route: 'dashboard', get label() { return tr('Tiến độ') } },
  { section: 'battle', route: 'battle', label: 'Kotoba Battle' },
]
const route = useRoute()
const router = useRouter()
const { currentUser } = useSession()

async function logout(): Promise<void> {
  clearSession()
  await router.replace({ name: 'login' })
}
</script>

<template>
  <header class="app-header">
    <div class="identity">
      <RouterLink class="brand" :to="{ name: 'vocabs' }">
        <img src="/jlpt-mark.svg" width="32" height="32" alt="" />
        <span>JLPT Trainer</span>
      </RouterLink>
      <LanguageSettings />
    </div>
    <nav class="main-navigation" :aria-label="tr('Điều hướng chính')">
      <RouterLink v-for="item in sections" :key="item.section" :to="{ name: item.route }"
        :class="{ active: route.meta.section === item.section }">{{ item.label }}</RouterLink>
    </nav>
    <div class="account">
      <RouterLink class="text-button" :to="{ name: 'onboarding' }">{{ tr('Quiz đầu vào') }}</RouterLink>
      <RouterLink class="text-button" :to="{ name: 'change-password' }">{{ tr('Đổi mật khẩu') }}</RouterLink>
      <span>{{ currentUser?.displayName }}</span>
      <button class="text-button" type="button" @click="logout">{{ tr('Đăng xuất') }}</button>
    </div>
  </header>
</template>

<style scoped>
.app-header { flex-wrap: wrap; gap: 10px 24px; }
.brand { text-decoration: none; }
.identity { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.account span { overflow-wrap: anywhere; }
@media (max-width: 900px) { .identity { width: 100%; } }
.main-navigation, .account { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.main-navigation a { padding: 6px 0; text-decoration: none; border-bottom: 2px solid transparent; }
.main-navigation a:hover { border-color: #cbbfae; }
.main-navigation .active { color: #b7282e; border-color: #b7282e; font-weight: 700; }
@media (max-width: 620px) {
  .main-navigation { order: 1; width: 100%; }
  .main-navigation a { padding: 10px 0; }
}
</style>
