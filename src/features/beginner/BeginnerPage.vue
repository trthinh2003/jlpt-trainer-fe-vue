<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSession } from '@/features/auth/store/session'
import { markPlacementSeen } from '@/features/onboarding/visit'
import { reviewApi } from '@/features/review/api/review.api'
import { useRequest } from '@/shared/api/useRequest'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import { tr } from '@/shared/i18n'
import { bonus, lessons } from './lessons'
import { loadProgress, nextLesson, recordAnswer, saveProgress } from './progress'
import LessonCards from './LessonCards.vue'
import './beginner.css'

const { currentUser } = useSession()
const userId = currentUser.value!.userId
markPlacementSeen(userId)
const progress = ref(loadProgress(userId))
const localOnly = ref(false)
const route = useRoute()
const router = useRouter()
if (route.query.resume === '1') {
  const next = nextLesson(progress.value)
  if (next >= 0) progress.value.active = next
  void router.replace({ name: 'beginner' })
  save()
}
const active = computed(() => progress.value.active)
const lesson = computed(() => lessons[active.value])
const stage = computed(() => progress.value.stages[active.value])
const completed = computed(() => progress.value.stages.filter(s => s.completed).length)
const following = computed(() => nextLesson(progress.value))
const selected = ref<number>()
const solved = ref(false)
const hinted = ref(false)
const index = computed(() => stage.value.step - (solved.value ? 1 : 0))
const question = computed(() => lesson.value.questions[index.value])
const heading = useTemplateRef('heading')
const hasDue = ref(false)
const due = useRequest()
void due.run(signal => reviewApi.getDue({}, signal), rows => { hasDue.value = rows.length > 0 })

function save() {
  localOnly.value = !saveProgress(userId, progress.value)
}

function move() {
  selected.value = undefined
  solved.value = false
  hinted.value = false
  save()
  void nextTick(() => {
    heading.value?.focus({ preventScroll: true })
    heading.value?.scrollIntoView({ block: 'nearest' })
  })
}

function openLesson(i: number) {
  if (i === active.value) return
  progress.value.active = i
  move()
}

function answer(i: number) {
  if (solved.value) return
  if (i !== selected.value && stage.value.missed.includes(stage.value.step)) hinted.value = true
  selected.value = i
  solved.value = recordAnswer(progress.value, i)
  save()
}

function replay() {
  stage.value.step = -1
  stage.value.missed = []
  move()
}
</script>

<template>
  <main class="starter">
    <header class="intro">
      <div>
        <span class="overline">JLPT · N5</span>
        <h1>{{ tr('Lộ trình cho người mới') }}</h1>
      </div>
      <div class="track">
        <b>{{ tr('Đã xong {0} / {1} buổi', [completed, lessons.length]) }}</b>
        <progress :value="completed" :max="lessons.length" :aria-label="tr('Tiến độ lộ trình')" />
      </div>
    </header>
    <p v-if="localOnly" class="error" role="alert">{{ tr('Không lưu được trên thiết bị. Tiến độ chỉ giữ trong phiên này.') }}</p>
    <RouterLink v-if="hasDue" class="due" :to="{ name: 'review' }">
      {{ tr('Có thẻ đến hạn · Ôn ngay') }} →
    </RouterLink>
    <div class="layout">
      <nav class="itinerary" :aria-label="tr('Chọn buổi học')">
        <button v-for="(entry, i) in lessons" :key="entry.title" type="button"
          :aria-label="tr('Buổi {0}', [i+1]) + ' · ' + tr(entry.title) + (progress.stages[i].completed ? ' · ' + tr('Hoàn thành') : '')"
          :aria-current="active === i ? 'step' : undefined" @click="openLesson(i)">
          <span class="number" :class="{ done: progress.stages[i].completed }">{{ progress.stages[i].completed ? '✓' : i+1 }}</span>
          <span class="lesson-name">{{ tr(entry.title) }}</span>
        </button>
      </nav>
      <section class="workspace" aria-labelledby="lesson-title">
        <div class="eyebrow">
          <strong>{{ tr('Buổi {0}', [active+1]) }}</strong>
          <span v-if="question">{{ tr('Câu') }} {{ index+1 }} / {{ lesson.questions.length }}</span>
          <span v-else-if="index < 0">{{ tr('{0} câu luyện tập', [lesson.questions.length]) }}</span>
          <span v-else>✓ {{ tr('Hoàn thành') }}</span>
        </div>
        <h2 id="lesson-title" ref="heading" tabindex="-1">{{ tr(lesson.title) }}</h2>

        <template v-if="index < 0">
          <p class="guide">{{ tr(lesson.guide) }}</p>
          <div v-if="lesson.kana" class="kana">
            <div v-for="[hiragana, katakana, romaji] in lesson.kana" :key="hiragana">
              <b lang="ja">{{ hiragana }}</b><span lang="ja">{{ katakana }}</span>
              <small>{{ romaji }}</small>
              <PronunciationButton :text="hiragana" :label="tr('âm {0}', [romaji])" />
            </div>
          </div>
          <LessonCards v-if="lesson.cards.length" :cards="lesson.cards" />
          <div v-else-if="!lesson.kana" class="collage">
            <img v-for="card in lessons[2].cards" :key="card.text" :src="card.image" alt="" />
          </div>
          <div class="actions">
            <button type="button" class="forward" @click="stage.step = 0; move()">{{ tr('Bắt đầu luyện tập') }} →</button>
            <button v-if="active < 2" type="button" class="link" @click="openLesson(2)">{{ tr('Đã biết kana? Học từ vựng') }}</button>
          </div>
        </template>

        <div v-else-if="question" :key="index" class="practice">
          <p class="guide">{{ tr(question.task) }}</p>
          <img v-if="question.image" class="cue-art" :src="question.image.image" :alt="tr(question.image.meaning)" />
          <div v-if="question.cue" class="cue">
            <b lang="ja">{{ question.cue }}</b>
            <PronunciationButton v-if="question.audio" :text="question.audio" :label="tr('câu hỏi')" />
          </div>
          <div class="answers" :class="{ pictures: question.pictures, letters: question.options.length === 5 }">
            <button v-for="(option, i) in question.options" :key="option" type="button" :disabled="solved"
              :class="{ right: selected === i && solved, wrong: selected === i && !solved }" @click="answer(i)">
              <img v-if="question.pictures" :src="question.pictures[i].image" :alt="tr(option)" />
              <span v-else>{{ tr(option) }}</span>
            </button>
          </div>
          <p role="status" class="feedback" :class="{ mistake: !solved }">
            <template v-if="selected !== undefined">
              <b>{{ solved ? tr('Đúng rồi!') : tr('Thử lại nhé!') }}</b> <span v-if="solved || hinted">{{ tr(question.hint) }}</span>
            </template>
          </p>
          <div class="actions">
            <button v-if="solved" class="forward" type="button" @click="move">
              {{ stage.step === lesson.questions.length ? tr('Xem kết quả buổi học') : tr('Tiếp theo') }} →
            </button>
            <details v-else-if="lesson.kana || lesson.cards.length">
              <summary>{{ tr('Xem lại bài học') }}</summary>
              <p>{{ tr(lesson.guide) }}</p>
              <p v-for="row in lesson.kana" :key="row[0]" lang="ja">{{ row.join(' · ') }}</p>
              <p v-for="card in lesson.cards" :key="card.text">{{ card.reading }} · {{ tr(card.meaning) }} · {{ card.example }}</p>
            </details>
          </div>
        </div>

        <template v-else>
          <div class="result" role="status">
            <b>{{ completed === lessons.length ? tr('Bạn đã hoàn thành cả 7 buổi!') : tr('Bạn đã hoàn thành buổi {0}!', [active+1]) }}</b>
            <p>{{ tr('Đúng ngay lần đầu {0} / {1} câu.', [lesson.questions.length - stage.missed.length, lesson.questions.length]) }}</p>
          </div>
          <section v-if="stage.missed.length">
            <h3>{{ tr('Câu cần xem lại') }}</h3>
            <p v-for="i in stage.missed" :key="i" class="correction">
              <span>{{ tr('Câu') }} {{ i+1 }}<template v-if="lesson.questions[i].cue"> · {{ lesson.questions[i].cue }}</template></span>
              <strong>{{ tr(lesson.questions[i].options[lesson.questions[i].answer]) }}</strong>
              <small v-if="lesson.questions[i].hint !== lesson.questions[i].options[lesson.questions[i].answer]">{{ tr(lesson.questions[i].hint) }}</small>
            </p>
          </section>
          <div class="actions">
            <button v-if="following >= 0" class="forward" type="button" @click="openLesson(following)">
              {{ tr('Học buổi {0}', [following+1]) }} →
            </button>
            <RouterLink v-else class="forward" :to="{ name: 'vocabs', query: { level: '5' } }">{{ tr('Mở từ vựng N5') }} →</RouterLink>
            <button type="button" class="link" @click="replay">{{ tr('Học lại buổi này') }}</button>
            <RouterLink class="link" :to="{ name: 'garden' }">{{ tr('Chơi Vườn từ vựng') }}</RouterLink>
          </div>
          <template v-if="completed === lessons.length">
            <h3>{{ tr('Học thêm · Lần lượt hay cùng lúc?') }}</h3>
            <LessonCards :cards="bonus" />
          </template>
          <details v-if="lesson.cards.length || active === lessons.length-1">
            <summary>{{ tr('Chọn thẻ để ôn') }}</summary>
            <LessonCards v-if="lesson.cards.length" :cards="lesson.cards" />
            <template v-else>
              <LessonCards v-for="entry in lessons.slice(2,6)" :key="entry.title" :cards="entry.cards" />
            </template>
          </details>
        </template>
      </section>
    </div>
    <footer>
      <span>{{ tr('Tiến độ từng buổi được lưu trên trình duyệt này.') }}</span>
      <RouterLink v-if="!hasDue" :to="{ name: 'review' }">{{ tr('Ôn thẻ đến hạn') }} →</RouterLink>
    </footer>
  </main>
</template>
