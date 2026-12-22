<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { clearSession, useSession } from '@/features/auth/store/session'

const sections = [
  { section: 'catalog', route: 'vocabs', label: 'Kho học liệu' },
  { section: 'review', route: 'review', label: 'Ôn tập' },
  { section: 'quiz', route: 'mock-tests', label: 'Bài luyện' },
  { section: 'dashboard', route: 'dashboard', label: 'Tiến độ' },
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
    <RouterLink class="brand" :to="{ name: 'vocabs' }">
      <img src="/jlpt-mark.svg" width="32" height="32" alt="" />
      <span>JLPT Trainer</span>
    </RouterLink>
    <nav class="main-navigation" aria-label="Điều hướng chính">
      <RouterLink v-for="item in sections" :key="item.section" :to="{ name: item.route }"
        :class="{ active: route.meta.section === item.section }">{{ item.label }}</RouterLink>
    </nav>
    <div class="account">
      <RouterLink class="text-button" :to="{ name: 'onboarding' }">Quiz đầu vào</RouterLink>
      <RouterLink class="text-button" :to="{ name: 'change-password' }">Đổi mật khẩu</RouterLink>
      <span>{{ currentUser?.displayName }}</span>
      <button class="text-button" type="button" @click="logout">Đăng xuất</button>
    </div>
  </header>
</template>

<style scoped>
.app-header { flex-wrap: wrap; gap: 10px 24px; }
.brand { text-decoration: none; }
.main-navigation, .account { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.main-navigation a { padding: 6px 0; text-decoration: none; border-bottom: 2px solid transparent; }
.main-navigation a:hover { border-color: #cbbfae; }
.main-navigation .active { color: #b7282e; border-color: #b7282e; font-weight: 700; }
@media (max-width: 620px) {
  .main-navigation { order: 1; width: 100%; }
  .main-navigation a { padding: 10px 0; }
}
</style>
