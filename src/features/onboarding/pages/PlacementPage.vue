<script setup lang="ts">
import LanguageSettings from '@/shared/components/LanguageSettings.vue'
import { tr } from '@/shared/i18n'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useSession } from '@/features/auth/store/session'
import { guestId } from '@/shared/guest'
import { JlptLevel } from '@/shared/types/api'
import KanaVowels from '../components/KanaVowels.vue'
import type { PlacementAnswer } from '../placement'
import { placementLevels, placementQuizzes } from '../quizzes'
import { recommendPlacement } from '../recommendations'
import { placementCatalogLocation } from '../studyCatalogs'
import { saveStudyPlan } from '../studyPlan'
import type { PlacementCatalogRoute, PlacementLevel } from '../types'
import { markPlacementSeen } from '../visit'

type Step = 'welcome' | 'level' | 'quiz' | 'result'

const router = useRouter()
const { currentUser, isAuthenticated } = useSession()
const userId = () => currentUser.value?.userId ?? guestId
const step = ref<Step>('welcome')
const quizOrigin = ref<'welcome' | 'level'>('welcome')
const quizLevel = ref<PlacementLevel>(JlptLevel.N5)
const questionIndex = ref(0)
const answers = ref<PlacementAnswer[]>([])
const heading = ref<HTMLHeadingElement>()
const questions = computed(() => placementQuizzes[quizLevel.value].questions)
const question = computed(() => questions.value[questionIndex.value])
const recommendation = computed(() => recommendPlacement(quizLevel.value, answers.value))

onMounted(() => heading.value?.focus())
watch([step, questionIndex], () => heading.value?.focus(), { flush: 'post' })

function recordVisit(): void {
  markPlacementSeen(userId())
}

function startQuiz(level: PlacementLevel): void {
  if (step.value === 'welcome' || step.value === 'level') quizOrigin.value = step.value
  quizLevel.value = level
  questionIndex.value = 0
  answers.value = []
  step.value = 'quiz'
}

function advance(): void {
  if (answers.value[questionIndex.value] === undefined) return
  if (questionIndex.value < questions.value.length - 1) {
    questionIndex.value += 1
    return
  }
  recordVisit()
  saveStudyPlan(userId(), recommendation.value)
  step.value = 'result'
}

function back(): void {
  if (questionIndex.value > 0) questionIndex.value -= 1
  else step.value = quizOrigin.value
}

function openCatalog(name: PlacementCatalogRoute = 'vocabs', level?: JlptLevel): void {
  recordVisit()
  void router.replace(placementCatalogLocation(name, level))
}
</script>

<template>
  <main class="placement-page">
    <div class="placement-shell">
      <header class="placement-header">
        <div class="identity">
          <div class="brand">
            <img src="/jlpt-mark.svg" width="36" height="36" alt="" />
            <span>JLPT Trainer</span>
          </div>
          <LanguageSettings />
        </div>
        <button type="button" class="text-button" @click="openCatalog()">
          {{ step === 'result' ? tr('Về kho học liệu') : tr('Bỏ qua') }}
        </button>
      </header>

      <section v-if="step === 'welcome'" class="placement-card welcome">
        <h1 ref="heading" tabindex="-1">{{ tr('Bắt đầu học tiếng Nhật') }}</h1>
        <p class="muted">{{ tr('Làm quiz ngắn để tìm bài đầu tiên phù hợp với bạn.') }}</p>
        <div class="welcome-actions">
          <button type="button" class="primary-button" @click="startQuiz(JlptLevel.N5)">{{ tr('Mình mới bắt đầu') }}</button>
          <button type="button" class="secondary-button" @click="step = 'level'">{{ tr('Mình đã học tiếng Nhật') }}</button>
          <RouterLink class="path-link" :to="{ name: 'path', params: { level: 'n5' } }">{{ tr('Học theo lộ trình {0}', ['N5']) }} →</RouterLink>
        </div>
      </section>

      <section v-else-if="step === 'level'" class="placement-card">
        <h1 ref="heading" tabindex="-1">{{ tr('Bạn muốn học ở cấp nào?') }}</h1>
        <p class="muted">{{ tr('Chọn quiz theo cấp để nhận gợi ý hoặc mở thẳng kho học liệu.') }}</p>
        <div class="placement-actions quiz-levels" role="group" :aria-label="tr('Làm quiz theo cấp')">
          <button v-for="level in placementLevels" :key="level" type="button"
            class="secondary-button" @click="startQuiz(level)">{{ tr('Làm quiz N') }}{{ level }}</button>
        </div>
        <div class="placement-actions" role="group" :aria-label="tr('Mở kho học liệu theo cấp')">
          <button v-for="level in placementLevels" :key="level" type="button"
            class="secondary-button" @click="openCatalog('vocabs', level)">{{ tr('Học N') }}{{ level }}</button>
        </div>
        <div class="placement-actions">
          <button type="button" class="text-button" @click="step = 'welcome'">{{ tr('Quay lại') }}</button>
        </div>
      </section>

      <section v-else-if="step === 'quiz'" class="placement-card">
        <div class="quiz-progress">
          <span>{{ tr('Câu') }} {{ questionIndex + 1 }} / {{ questions.length }}</span>
          <progress :value="questionIndex + 1" :max="questions.length" :aria-label="tr('Vị trí trong quiz')" />
        </div>
        <h1 id="placement-question" ref="heading" tabindex="-1">{{ tr(question.prompt) }}</h1>
        <img v-if="question.image" :key="question.id" class="question-image"
          :src="question.image.src" :alt="tr(question.image.alt)" width="900" height="600" />
        <p v-if="question.japanese" class="japanese-prompt" lang="ja">{{ question.japanese }}</p>
        <form @submit.prevent="advance">
          <fieldset :key="question.id" class="answers" aria-labelledby="placement-question">
            <label v-for="(option, index) in question.options" :key="option"
              class="answer" :class="{ selected: answers[questionIndex] === index }">
              <input v-model="answers[questionIndex]" type="radio" :name="question.id" :value="index" />
              <span :lang="question.optionsLang === 'ja' ? 'ja' : undefined">{{ tr(option) }}</span>
            </label>
            <label class="answer" :class="{ selected: answers[questionIndex] === null }">
              <input v-model="answers[questionIndex]" type="radio" :name="question.id" :value="null" />
              <span>{{ tr('Chưa biết') }}</span>
            </label>
          </fieldset>
          <div class="placement-actions">
            <button type="button" class="text-button" @click="back">{{ tr('Quay lại') }}</button>
            <button type="submit" class="primary-button" :disabled="answers[questionIndex] === undefined">
              {{ questionIndex === questions.length - 1 ? tr('Xem gợi ý') : tr('Tiếp theo') }}
            </button>
          </div>
        </form>
      </section>

      <section v-else class="placement-card">
        <h1 ref="heading" tabindex="-1">{{ recommendation.title }}</h1>
        <p class="muted">{{ tr('Bạn trả lời đúng') }} {{ recommendation.score }} / {{ questions.length }} {{ tr('câu trong quiz ngắn.') }}</p>
        <p v-if="recommendation.detail">{{ recommendation.detail }}</p>
        <dl v-if="recommendation.breakdown" class="skill-results" :aria-label="tr('Kết quả theo nhóm câu hỏi')">
          <div v-for="skill in recommendation.breakdown" :key="skill.label">
            <dt>{{ skill.label }}</dt>
            <dd>{{ skill.score }} / {{ skill.total }}</dd>
          </div>
        </dl>
        <KanaVowels v-if="recommendation.practiceKana" />
        <div class="placement-actions result-actions">
          <button type="button" class="primary-button"
            @click="openCatalog(recommendation.primary.route, recommendation.primary.level)">
            {{ recommendation.primary.label }}
          </button>
          <button v-if="recommendation.review" type="button" class="secondary-button"
            @click="openCatalog(recommendation.review.route, recommendation.review.level)">
            {{ recommendation.review.label }}
          </button>
        </div>
        <div class="placement-actions result-actions">
          <RouterLink class="path-link" :to="{ name: 'path', params: { level: `n${quizLevel}` } }">
            {{ tr('Học theo lộ trình {0}', [`N${quizLevel}`]) }} →
          </RouterLink>
          <button type="button" class="text-button" @click="startQuiz(quizLevel)">{{ tr('Làm lại quiz') }}</button>
          <RouterLink v-if="isAuthenticated" class="text-button" :to="{ name: 'dashboard' }">{{ tr('Xem trên Tiến độ') }}</RouterLink>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.placement-page {
  min-height: 100vh;
  padding: clamp(16px, 4vw, 48px) clamp(12px, 4vw, 28px);
  background: radial-gradient(ellipse at top, #f8e2d5, transparent 55%), #f1ede2;
}
.placement-shell { max-width: 620px; margin: 0 auto; }
.placement-header, .placement-actions, .quiz-progress {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 14px;
}
.placement-header { margin-bottom: 12px; }
.identity { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
@media (max-width: 540px) {
  .placement-header { flex-wrap: wrap; }
  .identity { width: 100%; }
}
.placement-card {
  padding: clamp(16px, 4vw, 32px);
  border: 1px solid #dfd2c2;
  border-radius: 16px;
  background: #fffdf8;
  box-shadow: 0 12px 32px #1e2a4a14;
}
.placement-card h1 {
  margin: 0 0 10px;
  font-size: clamp(1.375rem, 4.6vw, 2rem);
  line-height: 1.3;
  overflow-wrap: anywhere;
  scroll-margin-top: 1rem;
}
.placement-card p { line-height: 1.55; }
.welcome { padding-block: clamp(22px, 7vw, 56px); }
.welcome-actions { display: grid; gap: 10px; }
.path-link { text-align: center; color: #135b51; font-weight: 700; padding: 10px 0; }
.placement-actions { margin-top: 14px; }
.quiz-levels { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.quiz-levels button { padding-inline: 6px; }
.placement-page button, .result-actions a { min-height: 44px; }
.result-actions a { display: inline-flex; align-items: center; }
.secondary-button {
  padding: 8px 14px;
  border: 1px solid #d7c9b8;
  border-radius: 8px;
  background: #fffdf8;
  color: #1e2a4a;
}
.secondary-button:hover { background: #f3ece0; }
.placement-page button:focus-visible { outline: 2px solid #1e2a4a; outline-offset: 2px; }
.placement-page button:disabled { cursor: not-allowed; opacity: .55; }
.quiz-progress { margin-bottom: 10px; font-weight: 700; font-size: .875rem; }
.quiz-progress progress { flex: 1; min-width: 6rem; height: 8px; accent-color: #96242f; }
.question-image {
  display: block;
  width: 100%;
  height: clamp(138px, 43vw, 246px);
  margin: 12px 0;
  border-radius: 10px;
  object-fit: cover;
  object-position: center 58%;
}
.placement-card .japanese-prompt {
  margin: 8px 0 12px;
  font-size: clamp(1.375rem, 5.5vw, 1.875rem);
  font-weight: 700;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.answers { display: grid; gap: 7px; min-width: 0; margin: 0; padding: 0; border: 0; }
.answer {
  display: flex;
  align-items: center;
  min-height: 44px;
  gap: 10px;
  padding: 8px 12px;
  border: 1px solid #dfd2c2;
  border-radius: 8px;
  cursor: pointer;
}
.answer input { flex: none; width: 16px; height: 16px; margin: 0; accent-color: #96242f; }
.answer:focus-within { outline: 2px solid #1e2a4a; outline-offset: 2px; }
.answer.selected { border-color: #96242f; background: #fbefeb; font-weight: 700; }
.skill-results {
  display: flex;
  flex-wrap: wrap;
  margin: 12px 0 16px;
  gap: 8px;
}
.skill-results > div {
  flex: 1 1 auto;
  padding: 8px 10px;
  border-radius: 8px;
  background: #f3ece0;
}
.skill-results dd { margin: 3px 0 0; font-weight: 700; }
.result-actions { justify-content: flex-start; }
</style>
