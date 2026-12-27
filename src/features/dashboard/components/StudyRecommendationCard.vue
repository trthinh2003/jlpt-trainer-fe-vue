<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed, ref, watch } from 'vue'
import { useSession } from '@/features/auth/store/session'
import KanaVowels from '@/features/onboarding/components/KanaVowels.vue'
import { placementCatalogLocation, placementCatalogs } from '@/features/onboarding/studyCatalogs'
import { readStudyPlan } from '@/features/onboarding/studyPlan'
import type { StudyDestination } from '@/features/onboarding/types'
import { lessonLinks } from '@/features/path/outline'
import { currentLevel, isStarted, loadProgress, nextLesson } from '@/features/path/progress'
import { progressSync, syncProgress } from '@/features/path/sync'
import { say } from '@/features/path/text'
import SuggestedStudyItems from './SuggestedStudyItems.vue'

const { currentUser } = useSession()
const plan = computed(() => currentUser.value ? readStudyPlan(currentUser.value.userId) : undefined)
const userId = currentUser.value?.userId ?? ''
const level = ref(currentLevel(userId))
const path = ref(loadProgress(level.value, userId))
watch(progressSync.received, () => {
  level.value = currentLevel(userId)
  path.value = loadProgress(level.value, userId)
})
void syncProgress(userId, { pull: true })
const links = computed(() => lessonLinks(level.value))
const next = computed(() => links.value.findIndex(({ id }) => id === nextLesson(level.value, path.value)))
const count = computed(() => links.value.filter(({ id }) => path.value.lessons[id]?.completed).length)
const started = computed(() => isStarted(path.value))

function studyLabel({ route, level }: StudyDestination): string {
  return `${placementCatalogs[route].label} N${level}`
}
</script>

<template>
  <section class="vocab-card study-recommendation" aria-labelledby="study-recommendation-title">
    <h2 id="study-recommendation-title">{{ tr('Học gì tiếp theo?') }}</h2>
    <RouterLink class="path" :to="{ name: 'path', params: { level }, query: { resume: '1' } }">
      <span>
        <b>{{ tr('Lộ trình {0}', [level.toUpperCase()]) }}</b> · {{ tr('Đã xong {0} / {1} buổi', [count, links.length]) }}
        <span v-if="next >= 0">{{ tr('Buổi {0}', [next+1]) }} · {{ say(links[next].title) }}</span>
      </span>
      <strong>{{ next < 0 ? tr('Xem lại lộ trình {0}', [level.toUpperCase()]) : started ? tr('Tiếp tục học') : tr('Bắt đầu lộ trình {0}', [level.toUpperCase()]) }} →</strong>
    </RouterLink>
    <template v-if="plan">
      <p class="muted">{{ tr('Gợi ý từ quiz đầu vào gần nhất.') }}</p>
      <details v-if="plan.practiceKana" class="kana-practice">
        <summary>{{ tr('Luyện 5 nguyên âm tiếng Nhật') }}</summary>
        <KanaVowels />
      </details>
      <div class="study-actions">
        <RouterLink class="primary-button" :to="placementCatalogLocation(plan.primary.route, plan.primary.level)">
          {{ tr('Mở') }} {{ studyLabel(plan.primary) }}
        </RouterLink>
        <RouterLink v-if="plan.review" class="text-button"
          :to="placementCatalogLocation(plan.review.route, plan.review.level)">
          {{ tr('Ôn thêm') }} {{ studyLabel(plan.review) }}
        </RouterLink>
        <RouterLink class="text-button" :to="{ name: 'onboarding' }">{{ tr('Làm lại quiz') }}</RouterLink>
      </div>
      <SuggestedStudyItems :key="`${currentUser?.userId}:${plan.primary.route}:${plan.primary.level}`"
        :destination="plan.primary" />
    </template>
    <template v-else>
      <p class="muted">{{ tr('Làm quiz ngắn để nhận gợi ý về cấp độ và học liệu phù hợp.') }}</p>
      <div class="study-actions">
        <RouterLink class="primary-button" :to="{ name: 'onboarding' }">{{ tr('Làm quiz đầu vào') }}</RouterLink>
      </div>
    </template>
  </section>
</template>

<style scoped>
.study-recommendation { margin-bottom: 16px; }
.path { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 16px; margin: 14px 0; color: #164f48; background: #e2f0e8; border-radius: 12px; text-decoration: none; }
.path span span { display: block; font-size: .9rem; margin-top: 4px; }
.path:hover strong { text-decoration: underline; }
.study-recommendation h2 { margin: 0 0 6px; }
.study-recommendation p { margin-bottom: 8px; }
.study-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; }
.study-actions a { display: inline-flex; align-items: center; min-height: 44px; }
.study-actions .primary-button { text-decoration: none; }
.kana-practice { margin-bottom: 6px; }
.kana-practice summary { min-height: 44px; padding: 10px 0; font-weight: 700; cursor: pointer; }
.kana-practice summary:focus-visible { outline: 2px solid #1e2a4a; outline-offset: 2px; }
</style>
