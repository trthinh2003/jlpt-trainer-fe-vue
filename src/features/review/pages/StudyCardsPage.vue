<script setup lang="ts">
import { gloss, promptLabel } from '@/shared/i18n/meanings'
import { formatLocale, tr } from '@/shared/i18n'
import { computed, nextTick, ref, watch } from 'vue'
import { hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import AppLoading from '@/shared/components/AppLoading.vue'
import PageSizeSelect from '@/shared/components/PageSizeSelect.vue'
import { keepPlace, pageSize } from '@/shared/pageSize'
import type { CardType, JlptLevel, PagedResult } from '@/shared/types/api'
import { reviewApi } from '../api/review.api'
import ReminderSettings from '../components/ReminderSettings.vue'
import { cardTypeLabels, reviewCardTypes, reviewLevels, type StudyCardItem } from '../types'

const dateFormat = computed(() => new Intl.DateTimeFormat(formatLocale.value, { dateStyle: 'short', timeStyle: 'short' }))
const cardType = ref<CardType | ''>('')
const level = ref<JlptLevel | ''>('')
const schedule = ref<'due' | 'scheduled' | ''>('')
const searchInput = ref('')
const search = ref('')
const page = ref(1)
const result = ref<PagedResult<StudyCardItem>>()
const list = useRequest()
const removal = useRequest()
const confirming = ref<string>()
const feedback = ref('')
const feedbackStatus = ref<HTMLElement>()

function load(): Promise<void> {
  return list.run((signal) => reviewApi.list({
    pageNumber: page.value,
    pageSize: pageSize.value,
    cardType: cardType.value === '' ? undefined : cardType.value,
    level: level.value === '' ? undefined : level.value,
    due: schedule.value === '' ? undefined : schedule.value === 'due',
    search: search.value,
  }, signal), (data) => {
    const lastPage = Math.max(1, data.totalPages)
    if (page.value > lastPage) page.value = lastPage
    else result.value = data
  })
}

async function confirmRemoval(id: string): Promise<void> {
  confirming.value = id
  removal.error = ''
  feedback.value = ''
  await nextTick()
  document.getElementById('cancel-study-card-removal')?.focus()
}

async function cancelRemoval(id: string): Promise<void> {
  confirming.value = undefined
  await nextTick()
  document.getElementById(`remove-card-${id}`)?.focus()
}

async function remove(card: StudyCardItem): Promise<void> {
  if (removal.loading || confirming.value !== card.id) return
  await removal.run((signal) => removeCard(card.id, signal), () => { void showRemoved(card) })
}

async function removeCard(id: string, signal: AbortSignal): Promise<void> {
  try {
    await reviewApi.remove(id, signal)
  } catch (error) {
    if (!hasStatus(error, 404)) throw error
  }
}

async function showRemoved(card: StudyCardItem): Promise<void> {
  confirming.value = undefined
  feedback.value = tr('Đã gỡ {0} khỏi bộ ôn.', [card.prompt])
  await load()
  await nextTick()
  feedbackStatus.value?.focus({ preventScroll: true })
}

watch(searchInput, (value, _, onCleanup) => {
  const timer = window.setTimeout(() => { search.value = value.trim() }, 250)
  onCleanup(() => window.clearTimeout(timer))
})
watch([cardType, level, schedule, search], () => {
  page.value = 1
  feedback.value = ''
})
keepPlace(page)
watch([cardType, level, schedule, search, page, pageSize], () => {
  confirming.value = undefined
  removal.error = ''
  void load()
}, { immediate: true })
</script>

<template>
  <main class="content study-cards">
    <header class="page-heading">
      <h1>{{ tr('Bộ ôn cá nhân') }}</h1>
      <RouterLink class="primary-button" :to="{ name: 'review' }">{{ tr('Ôn thẻ đến hạn') }}</RouterLink>
    </header>

    <ReminderSettings />
    <fieldset class="study-filters" :aria-label="tr('Lọc bộ ôn')" :disabled="removal.loading">
      <div class="field study-search">
        <label for="study-search">{{ tr('Tìm chữ, cách đọc hoặc nghĩa') }}</label>
        <input id="study-search" v-model="searchInput" type="search" maxlength="100" />
      </div>
      <div class="field">
        <label for="study-type">{{ tr('Loại thẻ') }}</label>
        <select id="study-type" v-model="cardType">
          <option value="">{{ tr('Tất cả') }}</option>
          <option v-for="type in reviewCardTypes" :key="type" :value="type">{{ cardTypeLabels[type] }}</option>
        </select>
      </div>
      <div class="field">
        <label for="study-level">{{ tr('Cấp JLPT') }}</label>
        <select id="study-level" v-model="level">
          <option value="">{{ tr('Tất cả') }}</option>
          <option v-for="item in reviewLevels" :key="item" :value="item">N{{ item }}</option>
        </select>
      </div>
      <div class="field">
        <label for="study-schedule">{{ tr('Lịch ôn') }}</label>
        <select id="study-schedule" v-model="schedule">
          <option value="">{{ tr('Tất cả') }}</option>
          <option value="due">{{ tr('Đến hạn') }}</option>
          <option value="scheduled">{{ tr('Chưa đến hạn') }}</option>
        </select>
      </div>
      <div class="field"><PageSizeSelect /></div>
    </fieldset>

    <p v-if="feedback" ref="feedbackStatus" class="muted" role="status" tabindex="-1">{{ feedback }}</p>
    <AppLoading v-if="list.loading" :label="tr('Đang tải bộ ôn…')" />
    <div v-else-if="list.error" class="vocab-card">
      <p class="error" role="alert">{{ list.error }}</p>
      <button type="button" class="text-button" @click="load">{{ tr('Tải lại bộ ôn') }}</button>
    </div>
    <template v-else-if="result">
      <p v-if="!result.items.length" class="muted status">
        {{ cardType !== '' || level !== '' || schedule || search ? tr('Không có thẻ phù hợp.') : tr('Bộ ôn của bạn chưa có thẻ.') }}
      </p>
      <template v-else>
        <p class="result-count">{{ result.totalCount }} {{ tr('thẻ', result.totalCount) }}</p>
        <div class="vocab-list">
          <article v-for="card in result.items" :key="card.id" class="vocab-card study-card">
            <div class="word-line">
              <h2 lang="ja">{{ promptLabel(card.prompt) }}</h2>
              <span class="level-badge">{{ cardTypeLabels[card.cardType] }} · N{{ card.level }}</span>
            </div>
            <p class="meaning">{{ gloss(card.meaning, card.prompt) }}</p>
            <div class="card-schedule">
              <p :class="{ due: card.isDue }">
                <strong>{{ card.isDue ? tr('Đến hạn') : tr('Ôn tiếp') }}</strong>
                <time :datetime="card.nextReviewDate">{{ dateFormat.format(new Date(card.nextReviewDate)) }}</time>
              </p>
              <p v-if="card.lastReviewedAt" class="muted">{{ tr('Ôn gần nhất') }}
                <time :datetime="card.lastReviewedAt">{{ dateFormat.format(new Date(card.lastReviewedAt)) }}</time>
              </p>
            </div>
            <div v-if="confirming === card.id" class="remove-card">
              <p>{{ tr('Gỡ thẻ này? Lịch ôn sẽ bắt đầu lại nếu bạn thêm thẻ lần nữa.') }}</p>
              <p v-if="removal.error" class="error" role="alert">{{ removal.error }}</p>
              <div class="remove-actions">
                <button type="button" class="text-button danger" :disabled="removal.loading" @click="remove(card)">
                  {{ removal.loading ? tr('Đang gỡ…') : tr('Xác nhận gỡ') }}
                </button>
                <button id="cancel-study-card-removal" type="button" class="text-button" :disabled="removal.loading"
                  @click="cancelRemoval(card.id)">{{ tr('Hủy') }}</button>
              </div>
            </div>
            <button v-else :id="`remove-card-${card.id}`" type="button" class="text-button" :aria-label="tr('Gỡ thẻ {0}', [card.prompt])"
              :disabled="removal.loading" @click="confirmRemoval(card.id)">{{ tr('Gỡ thẻ') }}</button>
          </article>
        </div>
      </template>
      <nav v-if="result.totalPages > 1" class="pagination" :aria-label="tr('Phân trang bộ ôn')">
        <button type="button" :disabled="page <= 1 || removal.loading" @click="page -= 1">{{ tr('Trước') }}</button>
        <span>{{ tr('Trang') }} {{ result.pageNumber }} / {{ result.totalPages }}</span>
        <button type="button" :disabled="page >= result.totalPages || removal.loading" @click="page += 1">{{ tr('Sau') }}</button>
      </nav>
    </template>
  </main>
</template>

<style scoped>
.study-cards { max-width: 860px; }
.page-heading { flex-wrap: wrap; align-items: center; gap: 8px 20px; margin-bottom: 24px; }
.page-heading h1 { margin: 0; }
.study-filters {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  padding: 0;
  margin: 0 0 20px;
  border: 0;
}
.study-filters .field { margin: 0; }
.study-search { grid-column: 1 / -1; }
.result-count { margin: 0 0 8px; }
.study-card h2, .study-card .meaning { overflow-wrap: anywhere; }
.card-schedule { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 12px 0 4px; font-size: .875rem; }
.card-schedule p { margin: 0; }
.card-schedule time { margin-left: 4px; }
.card-schedule .due { color: #852229; }
.remove-card { margin-top: 8px; }
.remove-card p { margin: 0; }
.remove-actions { display: flex; gap: 12px; }
.study-card button { min-height: 40px; }
@media (max-width: 520px) {
  .study-filters { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
