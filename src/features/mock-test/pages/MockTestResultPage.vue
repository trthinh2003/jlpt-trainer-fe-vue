<script setup lang="ts">
import { choiceLabels, promptLabel } from '@/shared/i18n/meanings'
import { formatLocale, tr } from '@/shared/i18n'
import { computed, ref, watch } from 'vue'
import { getErrorMessage, hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import { cardTypeLabels } from '@/features/review/types'
import { CardType, JlptLevel } from '@/shared/types/api'
import { reviewApi } from '@/features/review/api/review.api'
import AppLoading from '@/shared/components/AppLoading.vue'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import { downloadBlob } from '@/shared/download'
import { mockTestApi } from '../api/mock-test.api'
import type { MockTestReview } from '../types'

const props = defineProps<{ id: string }>()
const result = ref<MockTestReview | null>(null)
const review = useRequest()
const download = useRequest()
const errorsOnly = ref(true)
const reviewActions = ref<Partial<Record<string, { status: 'adding' | 'added' | 'missing' | 'failed'; message?: string }>>>({})
const dates = computed(() => new Intl.DateTimeFormat(formatLocale.value, { dateStyle: 'short', timeStyle: 'short' }))
const percent = computed(() => new Intl.NumberFormat(formatLocale.value, { maximumFractionDigits: 2 }))
const visibleQuestions = computed(() => (result.value?.questions ?? [])
  .map((question, index) => ({ ...question, index }))
  .filter((question) => !errorsOnly.value || question.selectedChoiceIndex !== question.correctChoiceIndex))

function load(id: string): Promise<void> {
  download.cancel()
  errorsOnly.value = true
  reviewActions.value = {}
  result.value = null
  return review.run((signal) => mockTestApi.getReview(id, signal), (data) => { result.value = data })
}

async function addToReview(cardType: CardType, referenceId: string): Promise<void> {
  // Opening another result starts a new list, so a late reply stays with the old one.
  const actions = reviewActions.value
  const status = actions[referenceId]?.status
  if (status && status !== 'failed') return
  actions[referenceId] = { status: 'adding' }
  try {
    await reviewApi.add(cardType, referenceId)
    actions[referenceId] = { status: 'added' }
  } catch (error) {
    if (hasStatus(error, 409)) actions[referenceId] = { status: 'added' }
    else if (hasStatus(error, 404)) actions[referenceId] = { status: 'missing' }
    else actions[referenceId] = { status: 'failed', message: getErrorMessage(error) }
  }
}

async function downloadPdf(): Promise<void> {
  const id = result.value?.id
  if (!id || download.loading) return
  await download.run((signal) => mockTestApi.getPdf(id, signal), (pdf) => downloadBlob(pdf, `mocktest_result_${id}.pdf`))
}

watch(() => props.id, load, { immediate: true })
</script>

<template>
  <main class="content">
    <header class="page-heading">
      <h1>{{ tr('Kết quả bài luyện') }}</h1>
      <RouterLink class="text-button" :to="{ name: 'mock-tests' }">{{ tr('Về danh sách bài luyện') }}</RouterLink>
    </header>
    <AppLoading v-if="review.loading" :label="tr('Đang tải kết quả…')" />
    <section v-else-if="review.error" class="vocab-card">
      <p class="error" role="alert">{{ review.error }}</p>
      <button class="text-button" type="button" @click="load(id)">{{ tr('Thử lại') }}</button>
    </section>
    <template v-else-if="result">
      <section class="vocab-card summary">
        <h2>{{ cardTypeLabels[result.cardType] }} {{ JlptLevel[result.level] }} · {{ result.correctAnswers }} / {{ result.totalQuestions }} {{ tr('câu đúng') }}</h2>
        <p class="muted">
          {{ percent.format(result.scorePercentage) }}% ·
          <time :datetime="result.takenAt">{{ dates.format(new Date(result.takenAt)) }}</time>
        </p>
        <button class="text-button" type="button" :disabled="download.loading" @click="downloadPdf">
          {{ download.loading ? tr('Đang tải PDF…') : tr('Tải PDF') }}
        </button>
        <p v-if="download.error" class="error" role="alert">{{ download.error }}</p>
      </section>
      <p v-if="result.questions === null" class="muted">{{ tr('Bài luyện này chỉ có bản tổng kết.') }}</p>
      <section v-else aria-labelledby="question-review">
        <h2 id="question-review">{{ tr('Xem lại câu trả lời') }}</h2>
        <label class="filter"><input v-model="errorsOnly" type="checkbox" /> {{ tr('Chỉ hiện câu sai hoặc bỏ trống') }}</label>
        <p v-if="!visibleQuestions.length" class="muted">{{ tr('Bạn đã trả lời đúng tất cả các câu.') }}</p>
        <article v-for="question in visibleQuestions" :key="question.index" class="vocab-card answer">
          <div class="pronunciation-line">
            <h3>{{ question.index + 1 }}. <span lang="ja">{{ promptLabel(question.word) }}</span></h3>
            <PronunciationButton v-if="result.cardType === CardType.Vocab" :text="question.word" :reading="question.reading" />
          </div>
          <p v-if="question.reading" class="reading" lang="ja">{{ question.reading }}</p>
          <dl>
            <dt>{{ tr('Bạn chọn') }}</dt>
            <dd>{{ question.selectedChoiceIndex === null ? tr('Bỏ trống') : choiceLabels(question.choices)[question.selectedChoiceIndex] }}</dd>
            <dt>{{ tr('Đáp án') }}</dt>
            <dd>{{ choiceLabels(question.choices)[question.correctChoiceIndex] }}</dd>
          </dl>
          <div v-if="question.reviewReferenceId" class="review-action">
            <p v-if="reviewActions[question.reviewReferenceId]?.status === 'added'" class="muted" role="status">
              {{ tr('Đã có trong bộ ôn.') }}
            </p>
            <p v-else-if="reviewActions[question.reviewReferenceId]?.status === 'missing'" class="muted" role="status">
              {{ tr('Mục này đã được gỡ khỏi kho.') }}
            </p>
            <template v-else>
              <button type="button" class="text-button"
                :disabled="reviewActions[question.reviewReferenceId]?.status === 'adding'"
                @click="addToReview(result.cardType, question.reviewReferenceId)">
                {{ reviewActions[question.reviewReferenceId]?.status === 'adding' ? tr('Đang thêm…') : tr('Thêm vào bộ ôn') }}
              </button>
              <p v-if="reviewActions[question.reviewReferenceId]?.status === 'failed'" class="error" role="alert">
                {{ reviewActions[question.reviewReferenceId]?.message }}
              </p>
            </template>
          </div>
        </article>
      </section>
    </template>
  </main>
</template>

<style scoped>
.summary, .filter, .answer { margin-bottom: 16px; }
.filter { display: flex; gap: 8px; align-items: center; }
.answer h3 { margin: 0; }
.answer dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 6px 16px; margin: 0; }
.answer dt { font-weight: 700; }
.answer dd { margin: 0; overflow-wrap: anywhere; }
.review-action { margin-top: 12px; }
.review-action p { margin: 4px 0 0; }
</style>
