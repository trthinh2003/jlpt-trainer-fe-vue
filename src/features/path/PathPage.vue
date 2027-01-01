<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSession } from '@/features/auth/store/session'
import { useSignInLink } from '@/features/auth/useSignInLink'
import { markPlacementSeen } from '@/features/onboarding/visit'
import { reviewApi } from '@/features/review/api/review.api'
import { useRequest } from '@/shared/api/useRequest'
import AppLoading from '@/shared/components/AppLoading.vue'
import { guestId } from '@/shared/guest'
import { tr } from '@/shared/i18n'
import type { JlptLevel } from '@/shared/types/api'
import { lessonCards } from './cards'
import AddCards from './components/AddCards.vue'
import LessonNotes from './components/LessonNotes.vue'
import LessonQuestion from './components/LessonQuestion.vue'
import PathOutline from './components/PathOutline.vue'
import { loadLesson } from './content'
import type { Content } from './content/kit'
import { isOpenToGuests, lessonLinks, outlines, pathLevels, type PathLevel } from './outline'
import { loadProgress, newLesson, nextLesson, recordAnswer, rememberLevel, saveProgress } from './progress'
import { buildQuestions, type Question } from './questions'
import { say } from './text'
import { useProgressSync } from './useProgressSync'

const { level } = defineProps<{ level: PathLevel }>()
const { currentUser } = useSession()
const userId = currentUser.value?.userId ?? guestId
const guest = userId === guestId
const signIn = useSignInLink()
const isLocked = (id: string) => guest && !isOpenToGuests(level, id)
markPlacementSeen(userId)
rememberLevel(level, userId)
const route = useRoute()
const router = useRouter()

const catalogLevel = Number(level[1]) as JlptLevel
const units = outlines[level]
const links = lessonLinks(level)
const higher = pathLevels[pathLevels.indexOf(level) + 1] as PathLevel | undefined
const progress = ref(loadProgress(level, userId))
const localOnly = ref(false)
let touched = false
const sync = useProgressSync(userId, receive)
const unsynced = sync.failed
progress.value.lessons[progress.value.active] ??= newLesson()
if (route.query.resume === '1' && !guest) {
  select(nextLesson(level, progress.value) ?? progress.value.active)
  void router.replace({ name: 'path', params: { level } })
  save()
}

const content = shallowRef<Content>()
const lessonRequest = useRequest()
const solved = ref(false)
const heading = useTemplateRef('heading')

const active = computed(() => progress.value.active)
const unit = computed(() => units.find(({ lessons }) => lessons.some(({ id }) => id === active.value))!)
const link = computed(() => links.find(({ id }) => id === active.value)!)
const state = computed(() => progress.value.lessons[active.value])
const questions = computed(() => content.value ? buildQuestions(content.value, `${active.value}:${state.value.round}`) : [])
const index = computed(() => state.value.step - (solved.value ? 1 : 0))
const question = computed(() => questions.value[index.value] as Question | undefined)
const missed = computed(() => state.value.missed.flatMap(i => questions.value[i] ?? []))
const cards = computed(() => content.value ? lessonCards(content.value, catalogLevel) : [])
const completed = computed(() => links.filter(({ id }) => progress.value.lessons[id]?.completed).length)
const following = computed(() => nextLesson(level, progress.value))
const sealed = computed(() => unit.value.lessons.every(({ id }) => progress.value.lessons[id]?.completed))
const number = (id: string) => links.findIndex(link => link.id === id) + 1

watch(active, load, { immediate: true })
function load() {
  content.value = undefined
  void lessonRequest.run(() => loadLesson(level, unit.value.id, active.value), lesson => {
    content.value = lesson
    fit()
  }, () => { lessonRequest.error = 'Chưa tải được bài học. Hãy thử lại.' })
}
/** The lesson may have been rewritten since it was saved. */
function fit() {
  const { step, recap, round, completed } = state.value
  const total = questions.value.length
  if (recap ? step !== total : step >= total) progress.value.lessons[active.value] = newLesson(round + 1, completed)
}

/** Shows what other devices did. Once the learner has done something here, their lesson stays open. */
function receive() {
  rememberLevel(level, userId)
  const saved = loadProgress(level, userId)
  const open = active.value
  if (touched) {
    const completed = state.value.completed || saved.lessons[open]?.completed === true
    progress.value = { active: open, lessons: { ...saved.lessons, [open]: { ...state.value, completed } } }
    return
  }
  saved.lessons[saved.active] ??= newLesson()
  progress.value = saved
  if (saved.active === open && content.value) fit()
}

const hasDue = ref(false)
const due = useRequest()
if (!guest) void due.run(signal => reviewApi.getDue({ maxCards: 1 }, signal), rows => { hasDue.value = rows.length > 0 })

function save() {
  touched = true
  localOnly.value = !saveProgress(level, userId, progress.value)
  sync.queue()
}
function move() {
  solved.value = false
  save()
  void nextTick(() => {
    heading.value?.focus({ preventScroll: true })
    heading.value?.scrollIntoView({ block: 'nearest' })
  })
}
function select(id: string) {
  progress.value.lessons[id] ??= newLesson()
  progress.value.active = id
}
function openLesson(id: string) {
  if (isLocked(id)) return void router.push(signIn.value)
  if (id === active.value) return
  progress.value = loadProgress(level, userId)
  select(id)
  move()
}
function start() {
  state.value.step = 0
  move()
}
function replay() {
  progress.value.lessons[active.value] = newLesson(state.value.round + 1, true)
  move()
}
function answer(right: boolean) {
  recordAnswer(state.value, right, questions.value.length)
  solved.value = right
  save()
}
function rightAnswer({ options, answer, order, hint }: Question) {
  const option = options[answer]
  return order ? say(hint) : Array.isArray(option) ? say(option) : option.ja
}
</script>

<template>
  <main class="path">
    <header class="intro">
      <div>
        <nav v-if="pathLevels.length > 1" class="levels" :aria-label="tr('Chọn cấp')">
          <RouterLink v-for="item in pathLevels" :key="item" :to="{ name: 'path', params: { level: item } }">{{ item.toUpperCase() }}</RouterLink>
        </nav>
        <h1>{{ tr('Lộ trình {0}', [level.toUpperCase()]) }}</h1>
      </div>
      <div class="track">
        <b v-if="level === 'n2'" class="first-stage">{{ tr('Chặng mở đầu · Từ N3 lên N2') }}</b>
        <b>{{ tr('Đã xong {0} / {1} buổi', [completed, links.length]) }}</b>
        <progress :value="completed" :max="links.length" :aria-label="tr('Tiến độ lộ trình')" />
      </div>
    </header>
    <p v-if="localOnly && (guest || unsynced)" class="error" role="alert">{{ tr('Không lưu được trên thiết bị. Tiến độ chỉ giữ trong phiên này.') }}</p>
    <RouterLink v-if="hasDue" class="due" :to="{ name: 'review' }">{{ tr('Có thẻ đến hạn · Ôn ngay') }} →</RouterLink>

    <div class="layout">
      <PathOutline :units="units" :progress="progress" :is-locked="isLocked" @open="openLesson" />
      <section class="workspace" aria-labelledby="lesson-title">
        <div class="topline">
          <strong>{{ tr('Buổi {0}', [number(active)]) }} · {{ say(unit.title) }}</strong>
          <span v-if="question && index >= 0">{{ tr('Câu') }} {{ index + 1 }} / {{ questions.length }}</span>
          <span v-else-if="state.recap">✓ {{ tr('Hoàn thành') }}</span>
          <span v-else-if="unit.minna" class="book">Minna {{ unit.minna }} · Genki {{ unit.genki }}</span>
        </div>
        <progress v-if="question && index >= 0" class="steps" :value="state.step" :max="questions.length" aria-hidden="true" />
        <h2 id="lesson-title" ref="heading" tabindex="-1">{{ say(link.title) }}</h2>

        <template v-if="!content">
          <div v-if="lessonRequest.error" class="actions">
            <p class="error" role="alert">{{ lessonRequest.error }}</p>
            <button type="button" class="forward" @click="load">{{ tr('Thử lại') }}</button>
          </div>
          <AppLoading v-else compact :label="tr('Đang mở bài…')" />
        </template>

        <template v-else-if="question && index >= 0">
          <LessonQuestion :key="`${active}:${state.round}:${index}`" :question="question" :passage="content.passage"
            :missed="state.missed.includes(index)" @answer="answer" />
          <div class="actions">
            <button v-if="solved" class="forward" type="button" @click="move">
              {{ state.recap ? tr('Xem kết quả buổi học') : tr('Tiếp theo') }} →
            </button>
            <details v-else-if="content.kana || content.words || content.points">
              <summary>{{ tr('Xem lại bài học') }}</summary>
              <LessonNotes :content="content" :level="catalogLevel" />
            </details>
          </div>
        </template>

        <template v-else-if="state.recap">
          <div class="result">
            <span v-if="sealed" class="stamp" lang="ja" aria-hidden="true">{{ unit.seal }}</span>
            <div role="status">
              <b v-if="level === 'n2' && completed === links.length">{{ tr('Bạn đã hoàn thành chặng mở đầu N2!') }}</b>
              <b v-else-if="completed === links.length">{{ tr('Bạn đã đi hết lộ trình {0}!', [level.toUpperCase()]) }}</b>
              <b v-else-if="sealed">{{ tr('Bạn đã xong chặng {0}!', [say(unit.title)]) }}</b>
              <b v-else>{{ tr('Bạn đã hoàn thành buổi {0}!', [number(active)]) }}</b>
              <p>{{ tr('Đúng ngay lần đầu {0} / {1} câu.', [questions.length - missed.length, questions.length]) }}</p>
            </div>
          </div>
          <section v-if="missed.length" class="corrections">
            <h3>{{ tr('Câu cần xem lại') }}</h3>
            <p v-for="(item, i) in missed" :key="i">
              <span v-if="item.cue ?? item.meaning" :lang="item.cue ? 'ja' : undefined">{{ item.cue ?? say(item.meaning!) }}</span>
              <strong>{{ rightAnswer(item) }}</strong>
              <small v-if="say(item.hint) !== rightAnswer(item)">{{ say(item.hint) }}</small>
            </p>
          </section>
          <AddCards v-if="cards.length" :key="active" class="spaced" :cards="cards" />
          <div class="actions">
            <RouterLink v-if="following && isLocked(following)" class="forward" :to="signIn">{{ tr('Đăng nhập để học tiếp') }} →</RouterLink>
            <button v-else-if="following" class="forward" type="button" @click="openLesson(following)">
              {{ tr('Học buổi {0}', [number(following)]) }} →
            </button>
            <RouterLink v-else-if="higher" class="forward" :to="{ name: 'path', params: { level: higher } }">{{ tr('Học theo lộ trình {0}', [higher.toUpperCase()]) }} →</RouterLink>
            <RouterLink v-else class="forward" :to="{ name: 'mock-tests' }">{{ tr('Sang Bài luyện') }} →</RouterLink>
            <button type="button" class="link" @click="replay">{{ tr('Học lại buổi này') }}</button>
            <RouterLink v-if="!guest" class="link" :to="{ name: 'garden' }">{{ tr('Chơi Vườn từ vựng') }}</RouterLink>
          </div>
        </template>

        <template v-else>
          <p class="guide">{{ say(content.guide) }}</p>
          <LessonNotes :key="active" :content="content" :level="catalogLevel" />
          <section v-if="active.endsWith('Review')">
            <h3>{{ tr('Xem lại trước khi làm') }}</h3>
            <div class="earlier">
              <button v-for="item in unit.lessons.slice(0, -1)" :key="item.id" type="button" @click="openLesson(item.id)">{{ say(item.title) }}</button>
            </div>
          </section>
          <div class="actions">
            <button type="button" class="forward" @click="start">{{ tr('Bắt đầu luyện tập') }} →</button>
            <span class="count">{{ tr('{0} câu luyện tập', [questions.length]) }}</span>
            <button v-if="level === 'n5' && unit.id === 'kana'" type="button" class="link" @click="openLesson(units[1].lessons[0].id)">
              {{ tr('Đã biết kana? Vào bài 1') }}
            </button>
          </div>
          <AddCards v-if="cards.length" :key="active" class="spaced" :cards="cards" />
        </template>
      </section>
    </div>
    <footer>
      <span v-if="guest">{{ tr('Bạn đang học thử. Kết quả nằm trên trình duyệt này, khi đăng nhập sẽ được chuyển vào tài khoản.') }}</span>
      <span v-else-if="!(localOnly && unsynced)" role="status">{{ unsynced
        ? tr('Chưa đồng bộ được với tài khoản. Bài vẫn được lưu trên trình duyệt này, bạn cứ học tiếp.')
        : tr('Tiến độ được lưu vào tài khoản. Đăng nhập ở máy khác vẫn học tiếp được.') }}</span>
      <button v-if="unsynced" type="button" class="link" @click="sync.retry">{{ tr('Thử lại') }}</button>
    </footer>
  </main>
</template>

<style scoped>
.path { max-width: 1140px; margin: 0 auto; padding: 28px 24px 60px; color: #18304a; line-height: 1.5; overflow-wrap: anywhere; }
.intro, .topline, .actions { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: 12px; }
.intro { margin-bottom: 20px; }
.intro > div:first-child { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 18px; }
h1 { margin: 0; line-height: 1.2; font-size: clamp(1.6rem, 4vw, 2.2rem); }
.levels { display: flex; padding: 4px; border-radius: 14px; background: #efe7d8; }
.levels a { min-width: 58px; padding: 8px 14px; border-radius: 11px; color: #5d4f38; font-weight: 700; text-align: center; text-decoration: none; }
.levels [aria-current] { background: #b7282e; color: #fff; }
.first-stage { display: block; margin-bottom: 2px; }
.track { width: min(100%, 240px); color: #135b51; font-size: .9rem; }
progress { display: block; width: 100%; height: 12px; margin-top: 4px; accent-color: #135b51; }
.steps { height: 8px; margin-top: 12px; }
.layout { display: grid; grid-template-columns: minmax(250px, 28%) minmax(0, 1fr); align-items: start; gap: 24px; }
.workspace { min-height: 420px; padding: clamp(18px, 3vw, 34px); border: 1px solid #ded5c5; border-radius: 22px; background: #fffdf7; box-shadow: 0 6px 0 #e6dece; }
.topline { font-size: .875rem; font-weight: 700; color: #615845; }
.topline strong { padding: 4px 12px; border-radius: 20px; background: #fbe6d9; color: #993b29; }
.book { font-weight: 400; }
h2 { margin: 12px 0 4px; font-size: clamp(1.45rem, 3vw, 2rem); line-height: 1.25; scroll-margin-top: 20px; }
h2:focus { outline: none; }
h3 { margin: 22px 0 8px; font-size: 1.1rem; }
.guide { margin: 10px 0 0; color: #475466; }
.actions { margin-top: 24px; justify-content: flex-start; gap: 10px 20px; }
.actions p { margin: 0; }
.actions details { width: 100%; }
.spaced { margin-top: 20px; }
.forward, .link, summary { min-height: 44px; padding: 10px 0; border: 0; background: none; color: #135b51; font-weight: 700; cursor: pointer; }
.forward { padding: 13px 24px; border-radius: 12px; background: #18304a; color: #fff; text-decoration: none; }
.forward:hover { background: #304e6e; }
.link { text-decoration: underline; text-underline-offset: 3px; }
.earlier { display: flex; flex-wrap: wrap; gap: 8px; }
.earlier button { min-height: 44px; padding: 8px 16px; border: 1px solid #ded5c5; border-radius: 22px; background: #fff; color: #18304a; font-weight: 700; }
.earlier button:hover { border-color: #135b51; color: #135b51; }
.count { color: #5d594d; }
.due { display: block; width: fit-content; margin: -10px 0 10px; padding: 10px 0; color: #96242f; font-weight: 700; }
.result { display: flex; align-items: center; gap: 18px; margin-top: 18px; padding: 18px; border-radius: 14px; background: #e1f2e9; color: #135b51; }
.result b { font-size: 1.1rem; }
.result p { margin: 4px 0 0; }
.stamp { flex: none; display: grid; place-items: center; width: 74px; height: 74px; border: 3px solid #b7282e; border-radius: 14px; outline: 2px solid #b7282e; outline-offset: 3px; background: #b7282e; color: #fff8ec; font: 700 2.4rem "Shippori Mincho", serif; transform: rotate(-8deg); animation: stamp .45s cubic-bezier(.2, 1.6, .4, 1) both; }
@keyframes stamp { from { opacity: 0; transform: rotate(8deg) scale(2.2); } }
.corrections p { display: grid; margin: 0; padding: 10px 0; border-bottom: 1px solid #ece3d3; }
.corrections small { color: #5d594d; }
footer { display: flex; align-items: center; flex-wrap: wrap; gap: 0 14px; margin: 18px 2px; font-size: .9rem; color: #5d594d; }
:is(a, button, summary):focus-visible { outline: 3px solid #a63337; outline-offset: 3px; }
@media (max-width: 800px) {
  .path { padding: 18px 14px 40px; }
  .layout { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .track { width: 100%; }
  .workspace { padding: 16px; }
}
@media (prefers-reduced-motion: reduce) { .stamp { animation: none; } }
</style>
