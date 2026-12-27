<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed } from 'vue'
import { useSession } from '@/features/auth/store/session'
import KanaVowels from '@/features/onboarding/components/KanaVowels.vue'
import { placementCatalogLocation, placementCatalogs } from '@/features/onboarding/studyCatalogs'
import { readStudyPlan } from '@/features/onboarding/studyPlan'
import type { StudyDestination } from '@/features/onboarding/types'
import SuggestedStudyItems from './SuggestedStudyItems.vue'

const { currentUser } = useSession()
const plan = computed(() => currentUser.value ? readStudyPlan(currentUser.value.userId) : undefined)

function studyLabel({ route, level }: StudyDestination): string {
  return `${placementCatalogs[route].label} N${level}`
}
</script>

<template>
  <section class="vocab-card study-recommendation" aria-labelledby="study-recommendation-title">
    <h2 id="study-recommendation-title">{{ tr('Học gì tiếp theo?') }}</h2>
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
.study-recommendation h2 { margin: 0 0 6px; }
.study-recommendation p { margin-bottom: 8px; }
.study-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; }
.study-actions a { display: inline-flex; align-items: center; min-height: 44px; }
.study-actions .primary-button { text-decoration: none; }
.kana-practice { margin-bottom: 6px; }
.kana-practice summary { min-height: 44px; padding: 10px 0; font-weight: 700; cursor: pointer; }
.kana-practice summary:focus-visible { outline: 2px solid #1e2a4a; outline-offset: 2px; }
</style>
