<script setup lang="ts">
import { formatLocale, tr } from '@/shared/i18n'
import { computed, onUnmounted, ref } from 'vue'
import { getErrorMessage } from '@/shared/api/http'
import AppLoading from '@/shared/components/AppLoading.vue'
import { JlptLevel } from '@/shared/types/api'
import { cardTypeLabels, reviewCardTypes } from '@/features/review/types'
import { dashboardApi } from '../api/dashboard.api'
import StudyRecommendationCard from '../components/StudyRecommendationCard.vue'
import { lastStudyDays, studyStreak } from '../studyDays'
import type { HeatmapEntry, ProgressStats } from '../types'

const heatmapDays = 84
const streakDays = 365
const numbers = computed(() => new Intl.NumberFormat(formatLocale.value))
const scores = computed(() => new Intl.NumberFormat(formatLocale.value, { maximumFractionDigits: 1 }))
const dates = computed(() => new Intl.DateTimeFormat(formatLocale.value, { dateStyle: 'short', timeZone: 'UTC' }))
const loading = ref(true)
const errorMessage = ref('')
const heatmap = ref<HeatmapEntry[]>([])
const progress = ref<ProgressStats | null>(null)
const today = ref(new Date())
const selectedDate = ref('')
let activeRequest: AbortController | undefined

const reviewTotal = computed(() => days.value.reduce((total, day) => total + day.count, 0))
const streak = computed(() => studyStreak(
  lastStudyDays(today.value, streakDays),
  new Set(heatmap.value.filter(({ reviewCount, gameCount }) => reviewCount > 0 || gameCount > 0).map(({ studyDate }) => studyDate)),
))
const streakHint = computed(() => {
  if (streak.value.studiedToday) return tr('Hôm nay bạn đã học. Mai quay lại nhé!')
  return streak.value.current ? tr('Ôn một thẻ hoặc chơi một trận hôm nay để giữ chuỗi.') : tr('Ôn một thẻ hoặc chơi một trận để bắt đầu.')
})
const mastery = computed(() => reviewCardTypes.map((value) => {
  const stats = progress.value?.cardProgress.find((row) => row.cardType === value)
  return { value, label: cardTypeLabels[value], total: stats?.totalCards ?? 0, mastered: stats?.masteredCount ?? 0 }
}))
const recentResults = computed(() => progress.value?.mockTestTrend.slice(-12).reverse() ?? [])
const days = computed(() => {
  const active = new Map(heatmap.value.map((day) => [day.studyDate, day]))
  return lastStudyDays(today.value, heatmapDays).map((key) => {
    const date = new Date(key)
    const { reviewCount: count = 0, gameCount: games = 0 } = active.get(key) ?? {}
    return {
      key,
      count,
      games,
      intensity: count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : 3,
      label: tr('{0} · {1} lượt ôn{2}', [dates.value.format(date), numbers.value.format(count), games ? ' · ' + tr('{0} trận', [numbers.value.format(games)]) : '']),
    }
  })
})
const highlightedDay = computed(() => days.value.find((day) => day.key === selectedDate.value) ?? days.value.at(-1))

function moveHeatmapFocus(event: KeyboardEvent, index: number): void {
  const steps: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }
  const step = steps[event.key]
  if (step === undefined) return
  event.preventDefault()
  const next = Math.max(0, Math.min(index + step, days.value.length - 1))
  const cell = event.currentTarget as HTMLButtonElement
  const target = cell.parentElement?.children.item(next)
  if (target instanceof HTMLButtonElement) target.focus()
}

async function loadDashboard(): Promise<void> {
  activeRequest?.abort()
  const controller = new AbortController()
  activeRequest = controller
  loading.value = true
  errorMessage.value = ''
  try {
    const [activity, stats] = await Promise.all([
      dashboardApi.getHeatmap(streakDays, controller.signal),
      dashboardApi.getProgress(controller.signal),
    ])
    if (activeRequest !== controller) return
    today.value = new Date()
    heatmap.value = activity
    progress.value = stats
    selectedDate.value = ''
  } catch (error) {
    if (activeRequest === controller) errorMessage.value = getErrorMessage(error)
  } finally {
    controller.abort()
    if (activeRequest === controller) {
      loading.value = false
      activeRequest = undefined
    }
  }
}

onUnmounted(() => {
  activeRequest?.abort()
  activeRequest = undefined
})
void loadDashboard()
</script>

<template>
  <main class="app-page">
    <div class="content">
      <header class="page-heading">
        <h1>{{ tr('Tiến độ học') }}</h1>
      </header>

      <StudyRecommendationCard />
      <AppLoading v-if="loading" :label="tr('Đang tải tiến độ…')" />
      <section v-else-if="errorMessage" class="vocab-card">
        <p class="error" role="alert">{{ errorMessage }}</p>
        <button class="text-button" type="button" @click="loadDashboard">{{ tr('Thử lại') }}</button>
      </section>
      <div v-else class="dashboard-grid">
        <section class="vocab-card activity" aria-labelledby="activity-title">
          <h2 id="activity-title">{{ tr('Lịch ôn tập') }}</h2>
          <div class="streak" :class="{ lit: streak.studiedToday }">
            <span class="flame" aria-hidden="true">🔥</span>
            <div>
              <strong>{{ streak.current ? tr('{0} ngày liên tiếp', [numbers.format(streak.current)]) : tr('Chưa có chuỗi ngày học') }}</strong>
              <p>{{ streakHint }}</p>
            </div>
            <span v-if="streak.best" class="muted">{{ tr('Dài nhất trong năm qua:') }} {{ numbers.format(streak.best) }} {{ tr('ngày', streak.best) }}</span>
            <template v-if="!streak.studiedToday">
              <RouterLink class="text-button" :to="{ name: 'review' }">{{ tr('Ôn ngay') }}</RouterLink>
              <RouterLink class="text-button" :to="{ name: 'battle' }">{{ tr('Chơi một trận') }}</RouterLink>
            </template>
          </div>
          <p class="muted">{{ numbers.format(reviewTotal) }} {{ tr('lượt ôn trong') }} {{ heatmapDays }} {{ tr('ngày gần nhất, theo giờ Việt Nam') }}</p>
          <div class="heatmap" role="group" :aria-label="tr('Lượt ôn theo ngày. Dùng phím mũi tên để chuyển ngày.')">
            <button
              v-for="(day, index) in days"
              :key="day.key"
              type="button"
              :title="day.label"
              :aria-label="day.label"
              :aria-pressed="highlightedDay?.key === day.key"
              :tabindex="highlightedDay?.key === day.key ? 0 : -1"
              :data-intensity="day.intensity"
              :class="{ played: day.games }"
              @focus="selectedDate = day.key"
              @click="selectedDate = day.key"
              @keydown="moveHeatmapFocus($event, index)"
            ></button>
          </div>
          <p class="day-detail" role="status">{{ highlightedDay?.label }}</p>
          <ul class="legend muted" :aria-label="tr('Chú giải số lượt ôn')">
            <li><span data-intensity="0"></span>0</li>
            <li><span data-intensity="1"></span>1–2</li>
            <li><span data-intensity="2"></span>3–5</li>
            <li><span data-intensity="3"></span>6+</li>
            <li><span class="played" data-intensity="0"></span>{{ tr('Có chơi game') }}</li>
          </ul>
        </section>

        <section class="vocab-card" aria-labelledby="mastery-title">
          <h2 id="mastery-title">{{ tr('Mức độ ghi nhớ') }}</h2>
          <p class="muted">{{ tr('Thẻ thành thạo có ít nhất 3 lần ghi nhớ liên tiếp.') }}</p>
          <ul class="metric-list">
            <li v-for="row in mastery" :key="row.value">
              <div class="metric-label">
                <strong>{{ row.label }}</strong>
                <span>{{ numbers.format(row.mastered) }} / {{ numbers.format(row.total) }} {{ tr('thẻ', row.total) }}</span>
              </div>
              <progress :aria-label="tr('Thẻ thành thạo · {0}', [row.label])" :value="row.mastered" :max="row.total || 1"></progress>
            </li>
          </ul>
        </section>

        <section class="vocab-card" aria-labelledby="scores-title">
          <h2 id="scores-title">{{ tr('Điểm bài luyện') }}</h2>
          <p v-if="!recentResults.length" class="muted">{{ tr('Bạn chưa có kết quả bài luyện.') }}</p>
          <template v-else>
            <p class="muted">{{ tr('Điểm trung bình theo ngày giờ Việt Nam, loại bài và cấp độ, tối đa 12 nhóm gần nhất.') }}</p>
            <ol class="metric-list">
              <li v-for="row in recentResults" :key="`${row.takenDate}-${row.cardType}-${row.level}`">
                <div class="metric-label">
                  <strong>
                    {{ cardTypeLabels[row.cardType] }} {{ JlptLevel[row.level] }} ·
                    <time :datetime="row.takenDate">{{ dates.format(new Date(row.takenDate)) }}</time>
                  </strong>
                  <span>{{ scores.format(row.averageScore) }}% · {{ numbers.format(row.testCount) }} {{ tr('bài', row.testCount) }}</span>
                </div>
                <meter :aria-label="tr('Điểm trung bình {0} {1} ngày {2}', [cardTypeLabels[row.cardType], JlptLevel[row.level], dates.format(new Date(row.takenDate))])"
                  min="0" max="100" :value="row.averageScore"></meter>
              </li>
            </ol>
          </template>
        </section>
      </div>
    </div>
  </main>
</template>

<style scoped>
.legend, .legend li, .metric-label { display: flex; align-items: center; gap: 12px; }
.dashboard-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.activity { grid-column: 1 / -1; }
.streak { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; margin: 4px 0 14px; padding: 10px 14px; background: #f6efe3; border-radius: 12px; }
.streak.lit { background: #fde9dc; }
.streak > div { flex: 1 1 170px; }
.streak strong { font-size: 20px; }
.streak p { margin: 0; }
.streak a { display: inline-flex; align-items: center; min-height: 44px; }
.flame { font-size: 30px; line-height: 1; filter: grayscale(1); opacity: .55; }
.lit .flame { filter: none; opacity: 1; }
.heatmap {
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: repeat(7, auto);
  grid-auto-columns: minmax(0, 1fr);
  gap: clamp(3px, 1vw, 8px);
  max-width: 640px;
}
.heatmap button {
  aspect-ratio: 1.25;
  min-width: 0;
  padding: 0;
  border: 1px solid rgb(30 42 74 / 15%);
  border-radius: 3px;
}
.heatmap button:focus-visible { outline: 2px solid #1e2a4a; outline-offset: 1px; }
.heatmap button[aria-pressed="true"] { border-color: #1e2a4a; }
[data-intensity="0"] { background: #ebe4d7; }
[data-intensity="1"] { background: #efb8aa; }
[data-intensity="2"] { background: #c75c53; }
[data-intensity="3"] { background: #96242f; }
.played { position: relative; }
.played::after { content: ''; position: absolute; inset: 50% auto auto 50%; width: 6px; height: 6px; translate: -50% -50%; background: #1e2a4a; border: 1px solid #fff; border-radius: 50%; }
.day-detail { margin: 12px 0 8px; font-weight: 700; }
.legend, .metric-list { padding: 0; list-style: none; margin: 0; }
.legend { flex-wrap: wrap; }
.legend li { gap: 4px; }
.legend span { width: 12px; height: 12px; border-radius: 2px; }
.metric-list { display: grid; gap: 16px; }
.metric-label { justify-content: space-between; flex-wrap: wrap; gap: 4px 12px; }
progress, meter { width: 100%; accent-color: #96242f; }
@media (max-width: 620px) {
  .dashboard-grid { grid-template-columns: 1fr; }
}
</style>
