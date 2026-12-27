<script setup lang="ts">
import LanguageSettings from '@/shared/components/LanguageSettings.vue'
import { choiceLabels, promptLabel } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { computed, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ApiError, hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import AppLoading from '@/shared/components/AppLoading.vue'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import { cardTypeLabels } from '@/features/review/types'
import { CardType, JlptLevel } from '@/shared/types/api'
import { mockTestApi } from '../api/mock-test.api'
import { autoSubmitSeconds, shouldAutoSubmit } from '../autoSubmit'
import type { MockTestAttempt } from '../types'

const props = defineProps<{ id: string }>()
const router = useRouter()
const attempt = ref<MockTestAttempt | null>(null)
const choices = ref<(number | null)[]>([])
const paper = useRequest()
const submission = useRequest()
const confirming = ref(false)
const uncertain = ref(false)
const remaining = ref(0)
let deadline = 0
let autoSubmitted = false

const answered = computed(() => choices.value.filter((choice) => choice !== null).length)
const clock = computed(() => `${Math.floor(remaining.value / 60)}:${String(remaining.value % 60).padStart(2, '0')}`)
const questionControlsDisabled = computed(() => submission.loading || confirming.value || uncertain.value || remaining.value === 0)
const timer = window.setInterval(tick, 250)

function updateTime(): void {
  remaining.value = Math.max(0, Math.ceil((deadline - performance.now()) / 1000))
}

function tick(): void {
  updateTime()
  if (!attempt.value || autoSubmitted || submission.loading || uncertain.value ||
      !shouldAutoSubmit(remaining.value, answered.value)) return
  autoSubmitted = true
  void submit()
}

function draftKey(id: string): string {
  return `jlpt_mock_test_${id}`
}

function readDraft(data: MockTestAttempt): (number | null)[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(draftKey(data.id)) ?? 'null')
    if (Array.isArray(saved) && saved.length === data.questions.length) {
      return data.questions.map((question, index) => {
        const choice: unknown = saved[index]
        return typeof choice === 'number' && Number.isInteger(choice) && choice >= 0 && choice < question.choices.length
          ? choice : null
      })
    }
  } catch {
    // Storage is optional. The test remains usable in this tab.
  }
  return data.questions.map(() => null)
}

function choose(question: number, choice: number): void {
  if (!attempt.value) return
  choices.value[question] = choice
  try {
    sessionStorage.setItem(draftKey(attempt.value.id), JSON.stringify(choices.value))
  } catch {
    // Keep the selection in memory when storage is unavailable.
  }
}

async function openResult(id: string, resultId: string): Promise<void> {
  try {
    sessionStorage.removeItem(draftKey(id))
  } catch {
    // The saved result is already available on the server.
  }
  await router.replace({ name: 'mock-test-result', params: { id: resultId } })
}

function load(id: string): Promise<void> {
  submission.cancel()
  confirming.value = false
  uncertain.value = false
  attempt.value = null
  autoSubmitted = false
  return paper.run((signal) => mockTestApi.getAttempt(id, signal), (data) => {
    if (data.resultId) return openResult(id, data.resultId)
    deadline = performance.now() + Date.parse(data.expiresAt) - Date.parse(data.serverTime)
    updateTime()
    choices.value = readDraft(data)
    attempt.value = data
  })
}

async function submit(): Promise<void> {
  const data = attempt.value
  if (!data || submission.loading) return
  updateTime()
  if (remaining.value === 0 && !uncertain.value) return
  await submission.run((signal) => mockTestApi.submit(data.id, choices.value, signal), (resultId) => openResult(data.id, resultId), (cause) => {
    if (hasStatus(cause, 409)) {
      void load(data.id)
      return
    }
    if (hasStatus(cause, 410)) {
      deadline = 0
      updateTime()
    }
    uncertain.value = !(cause instanceof ApiError && cause.status >= 400 && cause.status < 500)
  })
}

watch(() => props.id, load, { immediate: true })
onUnmounted(() => window.clearInterval(timer))
</script>

<template>
  <main class="content">
    <header class="page-heading">
      <h1>{{ tr('Bài luyện') }} {{ attempt ? `${cardTypeLabels[attempt.cardType]} ${JlptLevel[attempt.level]}` : '' }}</h1>
      <RouterLink class="text-button" :to="{ name: 'mock-tests' }">{{ tr('Về danh sách bài luyện') }}</RouterLink>
      <LanguageSettings class="language-settings" />
    </header>
    <AppLoading v-if="paper.loading" :label="tr('Đang tải đề…')" />
    <section v-else-if="paper.error" class="vocab-card">
      <p class="error" role="alert">{{ paper.error }}</p>
      <button class="text-button" type="button" @click="load(id)">{{ tr('Tải lại đề') }}</button>
    </section>
    <form v-else-if="attempt" @submit.prevent="confirming = true">
      <div class="attempt-status">
        <span>{{ tr('Đã chọn') }} {{ answered }} / {{ attempt.questions.length }} {{ tr('câu', attempt.questions.length) }}</span>
        <strong role="timer">{{ tr('Còn') }} {{ clock }}</strong>
      </div>
      <p v-if="remaining > 0">{{ tr('Bài tự nộp khi còn') }} {{ autoSubmitSeconds }} {{ tr('giây nếu bạn đã chọn ít nhất một câu.') }}</p>
      <p v-if="remaining === 0 && !uncertain && !submission.loading" class="error" role="status">{{ tr('Phiên làm bài đã hết thời gian.') }}</p>
      <fieldset v-for="(question, index) in attempt.questions" :key="index" class="vocab-card question"
        :disabled="questionControlsDisabled">
        <legend>{{ index + 1 }}. <strong lang="ja">{{ promptLabel(question.word) }}</strong></legend>
        <p v-if="question.reading" class="reading pronunciation-line">
          <span lang="ja">{{ question.reading }}</span>
          <PronunciationButton v-if="attempt.cardType === CardType.Vocab && !questionControlsDisabled"
            :text="question.word" :reading="question.reading" />
        </p>
        <label v-for="(option, optionIndex) in choiceLabels(question.choices)" :key="optionIndex">
          <input type="radio" :name="`question-${index}`" :checked="choices[index] === optionIndex"
            @change="choose(index, optionIndex)" />
          {{ option }}
        </label>
      </fieldset>
      <p v-if="submission.error" class="error" role="alert">{{ submission.error }}</p>
      <div v-if="(confirming && remaining > 0) || submission.loading || uncertain" class="vocab-card confirmation">
        <p v-if="uncertain">{{ tr('Bạn có thể gửi lại bộ câu trả lời vừa nộp.') }}</p>
        <p v-else-if="!submission.loading">{{ tr('Nộp') }} {{ answered }} / {{ attempt.questions.length }} {{ tr('câu đã chọn?') }}</p>
        <button type="button" class="primary-button" :disabled="submission.loading" @click="submit">
          {{ submission.loading ? tr('Đang nộp…') : uncertain ? tr('Gửi lại') : tr('Xác nhận nộp') }}
        </button>
        <button v-if="!submission.loading && !uncertain" type="button" class="text-button" @click="confirming = false">{{ tr('Làm tiếp') }}</button>
      </div>
      <button v-else-if="remaining > 0" type="submit" class="primary-button">{{ tr('Nộp bài') }}</button>
      <RouterLink v-else class="text-button" :to="{ name: 'mock-tests' }">{{ tr('Chọn bài luyện mới') }}</RouterLink>
    </form>
  </main>
</template>

<style scoped>
.attempt-status {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 16px;
  padding: 12px 0;
  margin-bottom: 12px;
  background: #f1ede2;
}
.language-settings { margin-left: auto; }
.question { min-width: 0; margin: 0 0 16px; }
.question legend { padding: 0 6px; }
.question legend strong { font-size: 1.25rem; }
.question label { display: flex; align-items: start; gap: 8px; padding: 6px 0; overflow-wrap: anywhere; }
.question input { flex: none; accent-color: #1e2a4a; }
.confirmation button + button { margin-left: 12px; }
</style>
