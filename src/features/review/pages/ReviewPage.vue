<script setup lang="ts">
import { gloss, promptLabel } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import KanjiPracticePanel from '@/features/kanji-drawing/components/KanjiPracticePanel.vue'
import type { KanjiPracticeMode } from '@/features/kanji-drawing/types'
import VocabImagePreview from '@/features/vocab/components/VocabImagePreview.vue'
import AppLoading from '@/shared/components/AppLoading.vue'
import JapaneseExample from '@/shared/components/JapaneseExample.vue'
import KanjiReadings from '@/shared/components/KanjiReadings.vue'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import { CardType, type JlptLevel, ReviewGrade } from '@/shared/types/api'
import { useReviewSession } from '../composables/useReviewSession'
import { cardTypeLabels, reviewCardTypes, reviewLevels } from '../types'

const grades = [
  { value: ReviewGrade.Again, get label() { return tr('Quên') } },
  { value: ReviewGrade.Hard, get label() { return tr('Khó') } },
  { value: ReviewGrade.Good, get label() { return tr('Nhớ') } },
  { value: ReviewGrade.Easy, get label() { return tr('Dễ') } },
]
const selectedType = ref<CardType | ''>('')
const selectedLevel = ref<JlptLevel | ''>('')
const {
  appliedFilters, currentCard, totalCards, skippedCards, savedGrades, processedCards, content, contentAttempt,
  queueLoading, queueError, contentError, submitError, submitFeedback, isSubmitting, pendingGrade,
  lastReview, isUndoing, loadDueCards, retryContent, skipCard, submitGrade, undoLastReview,
} = useReviewSession()
const reviewScope = computed(() => {
  const { cardType, level } = appliedFilters.value
  const typeLabel = cardType === undefined ? '' : cardTypeLabels[cardType]
  const levelLabel = level === undefined ? '' : `N${level}`
  return [typeLabel, levelLabel].filter(Boolean).join(' · ')
})
const summary = computed(() => grades.map(grade => ({
  ...grade,
  count: savedGrades.value.filter(value => value === grade.value).length,
})))
let cardReturned = false
const isRevealed = ref(false)
const writeFromMeaning = ref(false)
const showGuidedPractice = ref(false)
const isKanji = computed(() => currentCard.value?.cardType === CardType.Kanji)
const practiceMode = computed<KanjiPracticeMode | undefined>(() => {
  if (!isKanji.value) return
  if (isRevealed.value) return showGuidedPractice.value ? 'guided' : undefined
  return writeFromMeaning.value ? 'memory' : undefined
})
const revealButton = ref<HTMLButtonElement | null>(null)
const practiceButton = ref<HTMLButtonElement | null>(null)
const answerHeading = ref<HTMLHeadingElement | null>(null)
const summaryHeading = ref<HTMLHeadingElement | null>(null)
const retryContentButton = ref<HTMLButtonElement | null>(null)

function applyFilters(): void {
  void loadDueCards({
    cardType: selectedType.value === '' ? undefined : selectedType.value,
    level: selectedLevel.value === '' ? undefined : selectedLevel.value,
  })
}

watch([currentCard, contentAttempt], () => {
  isRevealed.value = false
  showGuidedPractice.value = false
})

watch([revealButton, retryContentButton, summaryHeading], ([reveal, retry, finished]) => {
  if (processedCards.value > 0 || cardReturned) (reveal ?? retry ?? finished)?.focus({ preventScroll: true })
}, { flush: 'post' })

async function revealAnswer(): Promise<void> {
  if (!content.value || isRevealed.value) return
  isRevealed.value = true
  await nextTick()
  answerHeading.value?.focus({ preventScroll: true })
}

async function undo(): Promise<void> {
  cardReturned = true
  await undoLastReview()
}

function togglePractice(): void {
  if (isRevealed.value) showGuidedPractice.value = !showGuidedPractice.value
  else writeFromMeaning.value = !writeFromMeaning.value
}

function closePractice(): void {
  togglePractice()
  practiceButton.value?.focus({ preventScroll: true })
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.repeat || event.isComposing ||
      event.ctrlKey || event.altKey || event.metaKey || event.shiftKey ||
      queueLoading.value || queueError.value) return
  const target = event.target
  if (target instanceof HTMLElement &&
      (target.isContentEditable || target.closest('input, textarea, select, [role="textbox"]'))) return

  if (event.code === 'KeyZ' && lastReview.value) {
    event.preventDefault()
    void undo()
    return
  }
  if (!content.value) return

  if (event.code === 'Space' && !isRevealed.value) {
    if (target instanceof HTMLElement && target.closest('button, a, [role="button"]')) return
    event.preventDefault()
    void revealAnswer()
    return
  }

  if (!isRevealed.value || !/^[1-4]$/.test(event.key)) return
  const grade = grades[Number(event.key) - 1]
  if (!grade) return
  event.preventDefault()
  void submitGrade(grade.value)
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  applyFilters()
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <main class="app-page">
    <div class="content review-content">
      <div class="page-heading">
        <h1>{{ tr('Ôn tập') }}</h1>
        <RouterLink class="text-button" :to="{ name: 'study-cards' }">{{ tr('Bộ ôn cá nhân') }}</RouterLink>
      </div>

      <form class="review-filters" :aria-label="tr('Lọc thẻ đến hạn')" @submit.prevent="applyFilters">
        <div class="field">
          <label for="review-card-type">{{ tr('Loại thẻ') }}</label>
          <select id="review-card-type" v-model="selectedType" :disabled="queueLoading">
            <option value="">{{ tr('Tất cả') }}</option>
            <option v-for="type in reviewCardTypes" :key="type" :value="type">{{ cardTypeLabels[type] }}</option>
          </select>
        </div>
        <div class="field">
          <label for="review-level">{{ tr('Cấp JLPT') }}</label>
          <select id="review-level" v-model="selectedLevel" :disabled="queueLoading">
            <option value="">{{ tr('Tất cả') }}</option>
            <option v-for="level in reviewLevels" :key="level" :value="level">N{{ level }}</option>
          </select>
        </div>
        <button class="primary-button" type="submit" :disabled="queueLoading || isSubmitting">{{ tr('Tải thẻ đến hạn') }}</button>
      </form>

      <AppLoading v-if="queueLoading" :label="tr('Đang tải thẻ đến hạn…')" />
      <section v-else-if="queueError" class="vocab-card">
        <p class="error" role="alert">{{ queueError }}</p>
        <button class="text-button" type="button" @click="loadDueCards()">{{ tr('Tải lại danh sách') }}</button>
      </section>
      <section v-else-if="totalCards === 0" class="vocab-card">
        <h2>{{ tr('Chưa có thẻ đến hạn') }}</h2>
        <p v-if="reviewScope" class="review-scope muted">{{ reviewScope }}</p>
      </section>
      <template v-else>
        <div class="review-progress">
          <img src="/jlpt-mark.svg" width="32" height="32" alt="" />
          <div>
            <div class="progress-label">
              <span>{{ tr('Tiến độ lượt ôn') }}</span>
              <span>{{ processedCards }} / {{ totalCards }} {{ tr('thẻ', totalCards) }}</span>
            </div>
            <progress :value="processedCards" :max="totalCards" :aria-label="tr('Tiến độ lượt ôn')" />
            <p v-if="reviewScope" class="review-scope muted">{{ reviewScope }}</p>
          </div>
        </div>

        <section v-if="!currentCard" class="vocab-card review-summary">
          <h2 ref="summaryHeading" tabindex="-1">{{ tr('Hoàn thành lượt ôn') }}</h2>
          <p>{{ tr('Đã lưu') }} {{ savedGrades.length }} {{ tr('thẻ', savedGrades.length) }}<span v-if="skippedCards"> {{ tr('· Bỏ qua') }} {{ skippedCards }} {{ tr('thẻ', skippedCards) }}</span></p>
          <dl class="grade-summary">
            <div v-for="grade in summary" :key="grade.value">
              <dt>{{ grade.label }}</dt>
              <dd>{{ grade.count }}</dd>
            </div>
          </dl>
          <button class="primary-button" type="button" @click="loadDueCards(appliedFilters)">{{ tr('Kiểm tra thẻ đến hạn') }}</button>
        </section>
        <section v-else-if="contentError" class="vocab-card review-placeholder">
          <p class="error" role="alert">{{ contentError }}</p>
          <div class="review-actions">
            <button ref="retryContentButton" class="text-button" type="button" @click="retryContent">
              {{ tr('Thử tải lại thẻ') }}
            </button>
            <button class="text-button" type="button" @click="skipCard">{{ tr('Bỏ qua trong lượt này') }}</button>
          </div>
        </section>
        <div v-else-if="!content" class="vocab-card review-placeholder">
          <AppLoading :label="tr('Đang tải nội dung thẻ…')" />
        </div>
        <article v-else class="vocab-card review-card">
          <div class="card-labels">
            <span>{{ cardTypeLabels[currentCard.cardType] }}</span>
            <span>{{ isRevealed ? tr('Mặt sau') : tr('Mặt trước') }}</span>
          </div>
          <div v-if="!isRevealed" class="card-face card-front" :class="{ 'memory-front': practiceMode === 'memory' }">
            <h2 v-if="practiceMode === 'memory'" class="memory-prompt">{{ gloss(content.meaning, content.prompt) }}</h2>
            <h2 v-else lang="ja">{{ promptLabel(content.prompt) }}</h2>
          </div>
          <div v-else class="card-face card-back">
            <div class="card-word">
              <p class="card-prompt" lang="ja">{{ promptLabel(content.prompt) }}</p>
              <PronunciationButton v-if="currentCard.cardType === CardType.Vocab"
                :text="content.prompt" :reading="content.reading" />
            </div>
            <h2 ref="answerHeading" tabindex="-1">{{ gloss(content.meaning, content.prompt) }}</h2>
            <p v-if="content.reading" class="reading" lang="ja">{{ content.reading }}</p>
            <VocabImagePreview v-if="content.imageVocabId" :vocab-id="content.imageVocabId" :word="content.prompt" />
            <KanjiReadings v-if="isKanji"
              :character="content.prompt" :on-yomi="content.onYomi" :kun-yomi="content.kunYomi" />
            <JapaneseExample v-if="content.example" class="card-example"
              :sentence="content.example" :translation="content.exampleMeaning" />
          </div>
          <div v-if="isKanji" class="writing-controls">
            <button ref="practiceButton" type="button" class="text-button" :disabled="isSubmitting"
              :aria-expanded="Boolean(practiceMode)" :aria-controls="practiceMode ? 'review-kanji-practice' : undefined"
              @click="togglePractice">{{ isRevealed ? tr('Luyện viết') : tr('Viết từ trí nhớ') }}</button>
          </div>
          <KanjiPracticePanel v-if="practiceMode" :key="`${currentCard.reviewCardId}:${practiceMode}`"
            id="review-kanji-practice" :mode="practiceMode" :character="content.prompt" :meaning="gloss(content.meaning, content.prompt)"
            :on-yomi="content.onYomi" :kun-yomi="content.kunYomi" @close="closePractice" />
          <footer class="card-controls">
            <template v-if="!isRevealed">
              <button
                ref="revealButton" class="primary-button reveal-button" type="button"
                aria-keyshortcuts="Space" @click="revealAnswer"
              >{{ tr('Hiện đáp án') }}</button>
              <span class="shortcut-hint muted"><kbd>Space</kbd> {{ tr('để lật thẻ') }}</span>
            </template>
            <template v-else>
              <p v-if="submitError" class="error" role="alert">{{ submitError }}</p>
              <div class="grade-actions" role="group" :aria-label="tr('Mức độ ghi nhớ')">
                <button
                  v-for="(grade, index) in grades" :key="grade.value" class="grade-button" type="button"
                  :disabled="isSubmitting || isUndoing || (pendingGrade !== null && pendingGrade.grade !== grade.value)"
                  :aria-keyshortcuts="String(index + 1)" @click="submitGrade(grade.value)"
                >
                  <kbd aria-hidden="true">{{ index + 1 }}</kbd>
                  {{ grade.label }}
                </button>
              </div>
              <p v-if="isSubmitting" class="save-status muted" role="status">{{ tr('Đang lưu lượt ôn…') }}</p>
            </template>
          </footer>
        </article>
        <div class="review-feedback">
          <p class="muted" role="status">{{ submitFeedback }}</p>
          <button v-if="lastReview" class="text-button" type="button" aria-keyshortcuts="Z"
            :disabled="isUndoing || isSubmitting" @click="undo">
            {{ isUndoing ? tr('Đang hoàn tác…') : tr('Hoàn tác lượt chấm') }} <kbd aria-hidden="true">Z</kbd>
          </button>
        </div>
      </template>
    </div>
  </main>
</template>

<style scoped>
.review-content { max-width: 740px; }
.review-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.review-filters {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr)) auto;
  align-items: end;
  gap: 12px;
  margin-bottom: 20px;
}
.review-filters .field { margin: 0; }
.review-scope { margin: 8px 0 0; font-size: .875rem; }
.review-progress {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}
.progress-label {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: .875rem;
  font-weight: 700;
}
.review-progress progress {
  display: block;
  width: 100%;
  height: 8px;
  margin-top: 6px;
  appearance: none;
  border: 0;
  border-radius: 8px;
  background: #e8dccf;
}
.review-progress progress::-webkit-progress-bar { border-radius: 8px; background: #e8dccf; }
.review-progress progress::-webkit-progress-value { border-radius: 8px; background: #b7282e; }
.review-progress progress::-moz-progress-bar { border-radius: 8px; background: #b7282e; }
.review-card,
.review-placeholder,
.review-summary { border-radius: 14px; }
.review-card,
.review-placeholder { min-height: 21rem; }
.review-card { display: flex; flex-direction: column; }
.review-placeholder { display: grid; align-content: center; justify-items: center; text-align: center; }
.card-labels {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #6b6558;
  font-size: .875rem;
  font-weight: 700;
}
.card-face {
  flex: 1;
  display: grid;
  align-content: center;
  min-height: 13rem;
  padding-block: 20px;
  text-align: center;
  overflow-wrap: anywhere;
  animation: show-face 160ms ease-out;
}
.card-face h2 { margin: 0; }
.card-back h2:focus,
.review-summary h2:focus { outline: none; }
.card-front h2 { font-size: clamp(1.65rem, 5.5vw, 2.75rem); }
.card-front.memory-front { flex: 0; min-height: 0; padding-block: 14px 4px; }
.card-front .memory-prompt { font-size: clamp(1.25rem, 3.5vw, 1.75rem); }
.card-back h2 { font-size: clamp(1.25rem, 3.5vw, 1.75rem); }
.card-word { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin-bottom: 8px; }
.card-prompt { margin: 0; color: #6b6558; font-weight: 700; }
.card-back .reading { margin: 10px 0 0; font-size: .95rem; }
.card-back :deep(.pronunciation-line) { justify-content: center; }
.card-example { margin-top: 16px; padding-top: 12px; border-top: 1px solid #e8dccf; font-size: .875rem; }
.writing-controls { text-align: center; }
.writing-controls button { min-height: 40px; }
.writing-controls + .card-controls, .kanji-practice + .card-controls { margin-top: 12px; }
.card-controls { text-align: center; }
.reveal-button { min-width: min(100%, 14rem); }
.shortcut-hint { display: inline-block; margin-left: 12px; font-size: .875rem; }
kbd {
  padding: 1px 5px;
  border: 1px solid #d8cebf;
  border-radius: 4px;
  background: #fffdf8;
  font-size: .75rem;
}
.grade-actions,
.grade-summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.grade-button {
  min-height: 44px;
  padding: 6px;
  border: 1px solid #d8cebf;
  border-radius: 8px;
  background: #f3eee4;
  color: #1e2a4a;
  font-weight: 700;
}
.grade-button:hover:enabled { background: #e8dccf; }
.grade-button:disabled { opacity: .55; cursor: not-allowed; }
.grade-button kbd { margin-right: 4px; }
.save-status { margin: 10px 0 0; font-size: .875rem; }
.review-feedback { display: flex; flex-wrap: wrap; align-items: center; gap: 0 14px; min-height: 40px; margin-top: 10px; font-size: .875rem; }
.review-feedback p { margin: 0; }
.review-feedback button { min-height: 40px; }
.grade-summary { margin: 20px 0; text-align: center; }
.grade-summary div { padding: 8px 4px; border-radius: 8px; background: #f3eee4; }
.grade-summary dt { color: #6b6558; font-size: .875rem; }
.grade-summary dd { margin: 4px 0 0; font-size: 1.25rem; font-weight: 700; }
@keyframes show-face {
  from { opacity: 0; transform: translateY(4px); }
}
@media (max-width: 450px) {
  .review-filters { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .review-filters button { grid-column: 1 / -1; }
  .review-card { padding-inline: 16px; }
  .reveal-button { width: 100%; }
}
@media (pointer: coarse) {
  .shortcut-hint,
  .review-feedback kbd,
  .grade-button kbd { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .card-face { animation: none; }
}
</style>
