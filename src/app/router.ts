import { createRouter, createWebHistory, type RouteLocationNormalized, type RouteRecordRaw } from 'vue-router'
import { useSession } from '@/features/auth/store/session'
import { isGuestTalk } from '@/features/kaiwa/guest'
import { placeIds, places } from '@/features/kaiwa/places'
import { hasSeenPlacement } from '@/features/onboarding/visit'
import { pathLevels } from '@/features/path/outline'
import { currentLevel } from '@/features/path/progress'
import { firstSync } from '@/features/path/sync'
import { guestId } from '@/shared/guest'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    /** Marks the page in the main navigation. Pages without a section hide the shared header. */
    section?: 'home' | 'path' | 'catalog' | 'practice' | 'games' | 'dashboard'
    requiresAuth?: boolean
    /** Open to everyone. Someone whose session ends here signs in again, so their work keeps going to the account. */
    savesProgress?: boolean
    guestOnly?: boolean
  }
}

const { currentUser, isAuthenticated } = useSession()
const pathPage = () => import('@/features/path/PathPage.vue')
/** The street needs an account, apart from one conversation anybody can try. */
const needsAccount = (to: Pick<RouteLocationNormalized, 'meta' | 'query'> & { name?: unknown }) => to.meta.requiresAuth === true && !isGuestTalk(to)
export const isLocked = (to: Parameters<typeof router.resolve>[0]) => !isAuthenticated.value && needsAccount(router.resolve(to))

async function bringProgress(): Promise<void> {
  if (currentUser.value) await firstSync(currentUser.value.userId)
}

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('./HomePage.vue'),
      meta: { guestOnly: true, section: 'home' },
    },
    {
      path: '/credits',
      name: 'credits',
      component: () => import('@/features/credits/CreditsPage.vue'),
      meta: { title: 'Ghi công' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/features/auth/pages/LoginPage.vue'),
      meta: { guestOnly: true, title: 'Đăng nhập' },
    },
    {
      path: '/login/:provider(google|github)',
      name: 'external-callback',
      component: () => import('@/features/auth/pages/ExternalCallbackPage.vue'),
      props: true,
      meta: { title: 'Đăng nhập' },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/features/auth/pages/RegisterPage.vue'),
      meta: { guestOnly: true, title: 'Đăng ký' },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/features/auth/pages/ForgotPasswordPage.vue'),
      meta: { title: 'Quên mật khẩu' },
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      component: () => import('@/features/auth/pages/ResetPasswordPage.vue'),
      meta: { title: 'Đặt lại mật khẩu' },
    },
    {
      path: '/reminder-off',
      name: 'reminder-off',
      component: () => import('@/features/review/pages/ReminderOffPage.vue'),
      meta: { title: 'Tắt nhắc ôn' },
    },
    {
      path: '/onboarding',
      name: 'onboarding',
      component: () => import('@/features/onboarding/pages/PlacementPage.vue'),
      meta: { title: 'Quiz đầu vào' },
    },
    {
      path: '/path',
      name: 'current-path',
      component: pathPage,
      beforeEnter: async () => {
        await bringProgress()
        return { name: 'path', params: { level: currentLevel(currentUser.value?.userId ?? guestId) } }
      },
    },
    {
      path: `/:level(${pathLevels.join('|')})`,
      name: 'path',
      component: pathPage,
      beforeEnter: bringProgress,
      // The key starts the page afresh for each level.
      props: ({ params: { level } }) => ({ level, key: level }),
      meta: { savesProgress: true, title: 'Lộ trình học', section: 'path' },
    },
    {
      path: '/battle',
      name: 'battle',
      component: () => import('@/features/battle/games/versus/BattlePage.vue'),
      meta: { requiresAuth: true, title: 'Kotoba Battle' },
    },
    {
      path: '/battle/lanterns',
      name: 'lanterns',
      component: () => import('@/features/battle/games/lanterns/LanternPage.vue'),
      meta: { requiresAuth: true, title: 'Lễ hội đèn lồng' },
    },
    {
      path: '/battle/race',
      name: 'race',
      component: () => import('@/features/battle/games/race/RacePage.vue'),
      meta: { requiresAuth: true, title: 'Đua xe từ vựng' },
    },
    {
      path: '/battle/garden',
      name: 'garden',
      component: () => import('@/features/battle/games/garden/GardenPage.vue'),
      meta: { requiresAuth: true, title: 'Vườn từ vựng' },
    },
    {
      path: '/battle/yatai',
      name: 'yatai',
      component: () => import('@/features/battle/games/yatai/YataiPage.vue'),
      meta: { requiresAuth: true, title: 'Quán đêm yêu quái' },
    },
    {
      path: '/battle/climb',
      name: 'climb',
      component: () => import('@/features/battle/games/climb/ClimbPage.vue'),
      meta: { requiresAuth: true, title: 'Khỉ leo cây' },
    },
    {
      path: '/battle/friends',
      name: 'duel',
      component: () => import('@/features/battle/games/versus/DuelPage.vue'),
      meta: { requiresAuth: true, title: 'Đấu bạn bè' },
    },
    {
      path: '/vocabs',
      name: 'vocabs',
      component: () => import('@/features/vocab/pages/VocabPage.vue'),
      meta: { title: 'Kho từ vựng', section: 'catalog' },
    },
    {
      path: '/kanjis',
      name: 'kanjis',
      component: () => import('@/features/catalog/pages/CatalogBrowsePage.vue'),
      props: { kind: 'kanji' },
      meta: { title: 'Kho kanji', section: 'catalog' },
    },
    {
      path: '/grammar',
      name: 'grammar',
      component: () => import('@/features/catalog/pages/CatalogBrowsePage.vue'),
      props: { kind: 'grammar' },
      meta: { title: 'Kho ngữ pháp', section: 'catalog' },
    },
    {
      path: '/audio-lessons',
      name: 'audio-lessons',
      component: () => import('@/features/audio-lessons/pages/AudioLessonsPage.vue'),
      meta: { requiresAuth: true, title: 'Học qua audio', section: 'catalog' },
    },
    {
      path: '/video-lessons',
      name: 'video-lessons',
      component: () => import('@/features/video-lessons/pages/VideoLessonsPage.vue'),
      meta: { requiresAuth: true, title: 'Bài học video', section: 'catalog' },
    },
    {
      path: '/review',
      name: 'review',
      component: () => import('@/features/review/pages/ReviewPage.vue'),
      meta: { requiresAuth: true, title: 'Ôn tập', section: 'practice' },
    },
    {
      path: '/review/cards',
      name: 'study-cards',
      component: () => import('@/features/review/pages/StudyCardsPage.vue'),
      meta: { requiresAuth: true, title: 'Bộ ôn cá nhân', section: 'practice' },
    },
    {
      path: '/account/password',
      name: 'change-password',
      component: () => import('@/features/auth/pages/ChangePasswordPage.vue'),
      meta: { requiresAuth: true, title: 'Đổi mật khẩu' },
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/features/dashboard/pages/DashboardPage.vue'),
      meta: { requiresAuth: true, title: 'Tiến độ học', section: 'dashboard' },
    },
    {
      path: '/kaiwa',
      name: 'kaiwa',
      component: () => import('@/features/kaiwa/KaiwaPage.vue'),
      meta: { savesProgress: true, title: 'Hội thoại', section: 'practice' },
    },
    ...placeIds.map((place): RouteRecordRaw => ({
      path: `/kaiwa/${place}`,
      name: `kaiwa-${place}`,
      component: () => import('@/features/kaiwa/TownPage.vue'),
      props: { place },
      meta: { requiresAuth: true, savesProgress: true, title: places[place].title },
    })),
    {
      path: '/mock-tests',
      name: 'mock-tests',
      component: () => import('@/features/mock-test/pages/MockTestsPage.vue'),
      meta: { requiresAuth: true, title: 'Bài luyện', section: 'practice' },
    },
    {
      path: '/mock-tests/attempts/:id',
      name: 'mock-test-attempt',
      component: () => import('@/features/mock-test/pages/MockTestAttemptPage.vue'),
      meta: { requiresAuth: true, title: 'Làm bài luyện' },
      props: true,
    },
    {
      path: '/mock-tests/results/:id',
      name: 'mock-test-result',
      component: () => import('@/features/mock-test/pages/MockTestResultPage.vue'),
      meta: { requiresAuth: true, title: 'Kết quả bài luyện', section: 'practice' },
      props: true,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('./NotFoundPage.vue'),
      meta: { title: 'Không tìm thấy trang' },
    },
  ],
})

router.beforeEach((to) => {
  if (needsAccount(to) && !isAuthenticated.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && isAuthenticated.value) {
    return { name: 'vocabs' }
  }

  if (to.name === 'vocabs' && to.fullPath === '/vocabs' && currentUser.value &&
    !hasSeenPlacement(currentUser.value.userId)) {
    return { name: 'onboarding' }
  }
})
