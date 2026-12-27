<script setup lang="ts">
import { formatLocale, tr } from '@/shared/i18n'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useRequest } from '@/shared/api/useRequest'
import AppLoading from '@/shared/components/AppLoading.vue'
import { cardTypeLabels, reviewCardTypes } from '@/features/review/types'
import { CardType, JlptLevel, type PagedResult } from '@/shared/types/api'
import { mockTestApi } from '../api/mock-test.api'
import type { MockTestSummary } from '../types'

const router = useRouter()
const levels = [JlptLevel.N5, JlptLevel.N4, JlptLevel.N3, JlptLevel.N2, JlptLevel.N1]
const cardType = ref(CardType.Vocab)
const level = ref(JlptLevel.N5)
const questionCount = ref(10)
const creation = useRequest()
const list = useRequest()
const history = ref<PagedResult<MockTestSummary> | null>(null)
const dates = computed(() => new Intl.DateTimeFormat(formatLocale.value, { dateStyle: 'short', timeStyle: 'short' }))

async function start(): Promise<void> {
  if (creation.loading) return
  await creation.run((signal) => mockTestApi.start(cardType.value, level.value, questionCount.value, signal),
    (attempt) => router.push({ name: 'mock-test-attempt', params: { id: attempt.id } }))
}

function loadHistory(page = 1): Promise<void> {
  return list.run((signal) => mockTestApi.getHistory(page, signal), (found) => { history.value = found })
}

void loadHistory()
</script>

<template>
  <main class="content">
    <header class="page-heading">
      <h1>{{ tr('Bài luyện') }}</h1>
    </header>

    <section class="vocab-card">
      <h2>{{ tr('Tạo bài luyện') }}</h2>
      <p class="muted">{{ tr('Bạn có 15 phút làm bài. Số câu thực tế tùy vào kho của cấp đã chọn.') }}</p>
      <form @submit.prevent="start">
        <div class="form-grid">
          <div class="field">
            <label for="quiz-type">{{ tr('Nội dung') }}</label>
            <select id="quiz-type" v-model="cardType" :disabled="creation.loading">
              <option v-for="item in reviewCardTypes" :key="item" :value="item">{{ cardTypeLabels[item] }}</option>
            </select>
          </div>
          <div class="field">
            <label for="quiz-level">{{ tr('Cấp độ') }}</label>
            <select id="quiz-level" v-model="level" :disabled="creation.loading">
              <option v-for="item in levels" :key="item" :value="item">{{ JlptLevel[item] }}</option>
            </select>
          </div>
          <div class="field">
            <label for="question-count">{{ tr('Số câu') }}</label>
            <input id="question-count" v-model.number="questionCount" type="number" min="1" max="50" required
              :disabled="creation.loading" />
          </div>
        </div>
        <p v-if="creation.error" class="error" role="alert">{{ creation.error }}</p>
        <button class="primary-button" type="submit" :disabled="creation.loading">
          {{ creation.loading ? tr('Đang tạo bài…') : tr('Bắt đầu') }}
        </button>
      </form>
    </section>

    <section class="vocab-card history">
      <h2>{{ tr('Lịch sử làm bài') }}</h2>
      <AppLoading v-if="list.loading" compact :label="tr('Đang tải lịch sử…')" />
      <template v-else-if="list.error">
        <p class="error" role="alert">{{ list.error }}</p>
        <button class="text-button" type="button" @click="loadHistory(history?.pageNumber)">{{ tr('Thử lại') }}</button>
      </template>
      <p v-else-if="!history?.items.length" class="muted">{{ tr('Bạn chưa nộp bài luyện nào.') }}</p>
      <ul v-else>
        <li v-for="item in history.items" :key="item.id">
          <RouterLink :to="{ name: 'mock-test-result', params: { id: item.id } }">
            {{ cardTypeLabels[item.cardType] }} {{ JlptLevel[item.level] }} · {{ dates.format(new Date(item.takenAt)) }}
          </RouterLink>
          <span>{{ item.correctAnswers }} / {{ item.totalQuestions }} {{ tr('câu đúng') }}</span>
        </li>
      </ul>
      <nav v-if="history && history.totalPages > 1" class="pagination" :aria-label="tr('Phân trang lịch sử')">
        <button type="button" :disabled="list.loading || history.pageNumber <= 1" @click="loadHistory(history.pageNumber - 1)">
          {{ tr('Trước') }}
        </button>
        <span>{{ history.pageNumber }} / {{ history.totalPages }}</span>
        <button type="button" :disabled="list.loading || history.pageNumber >= history.totalPages" @click="loadHistory(history.pageNumber + 1)">
          {{ tr('Sau') }}
        </button>
      </nav>
    </section>
  </main>
</template>

<style scoped>
.history li { display: flex; flex-wrap: wrap; gap: 8px 16px; }
.history { margin-top: 16px; }
.history ul { list-style: none; padding: 0; margin: 0; }
.history li { justify-content: space-between; padding: 10px 0; border-top: 1px solid #ded8ca; }
</style>
