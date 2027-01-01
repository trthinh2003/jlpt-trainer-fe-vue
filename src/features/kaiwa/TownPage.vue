<script setup lang="ts">
import { useSession } from '@/features/auth/store/session'
import { isBoy, useAvatar } from '@/features/characters/avatars'
import { say } from '@/features/path/text'
import SoundButtons from '@/shared/audio/SoundButtons.vue'
import { useGameSound } from '@/shared/audio/useGameSound'
import AppLoading from '@/shared/components/AppLoading.vue'
import FullscreenButton from '@/shared/components/FullscreenButton.vue'
import ToolButton from '@/shared/components/ToolButton.vue'
import { useFullscreen } from '@/shared/fullscreen'
import { guestId } from '@/shared/guest'
import { tr } from '@/shared/i18n'
import { computed, onMounted, onUnmounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FlatTown from './FlatTown.vue'
import { useTalkLevel } from './level'
import { places, type PlaceId } from './places'
import { useProgress } from './progress'
import type { Cover, Target } from './scene/townScene'
import TalkPanel from './TalkPanel.vue'
import { choose, findTalk, talks, type Talk } from './talks'
import TownStage from './TownStage.vue'
import { useTalking } from './useTalking'

const props = defineProps<{ place: PlaceId }>()
const { people, title } = places[props.place]
const route = useRoute()
const router = useRouter()
const { currentUser } = useSession()
const { hero, look } = useAvatar()
const userId = currentUser.value?.userId ?? guestId
const { progress, finish, post } = useProgress(userId)
const sound = useGameSound('kaiwa')
useFullscreen()

const flat = ref(route.query.view === 'flat')
/** Opened from the card of one person, so the page closes with that conversation. */
const asked = flat.value ? findTalk(route.query.with) : undefined
const single = asked && people.includes(asked.who) ? asked : undefined
const failed = ref(false)
const ready = ref(flat.value)
const calm = ref(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
const wide = window.matchMedia('(min-width: 900px) and (min-height: 600px)')
const listed = ref(wide.matches)
const posted = ref(false)
const cover = ref<Cover>({ below: 0, right: 0 })
const stage = useTemplateRef('stage')
const sheet = useTemplateRef('sheet')

const isDone = ({ id }: Talk) => progress.value.slips[id] !== undefined
const level = useTalkLevel(userId)
const pick = () => choose(people, level.value, id => progress.value.slips[id] !== undefined)
/** Who talks about what stays the same from the first conversation on. Until then the account may add results. */
const visit = shallowRef(pick())
let settled = false
watch(progress, () => { if (!settled) visit.value = pick() })
const met = computed(() => visit.value.filter(isDone).map(({ who }) => who))
const sender = talks.find(({ who, errand }) => errand && people.includes(who))
const sent = computed(() => !flat.value && sender && isDone(sender) ? sender.errand : undefined)
const errand = computed(() => progress.value.posted ? undefined : sent.value)
const tasks = computed(() => [
  ...visit.value.map(talk => ({ id: talk.who as Target, label: say(talk.task), done: isDone(talk) })),
  ...(sent.value ? [{ id: 'errand' as Target, label: say(sent.value.task), done: progress.value.posted }] : []),
])
const done = computed(() => tasks.value.filter(task => task.done).length)

const talking = useTalking({
  player: () => isBoy(hero.value) ? 'boy' : 'girl',
  act: (manner, answering) => stage.value?.act(manner, answering),
  judged: natural => sound.play(natural ? 'hit' : 'miss'),
  finish({ id }, slips) {
    finish(id, slips)
    sound.play('won')
  },
})
const { partner, speaking, open, close } = talking
watch(speaking, sound.hush)

function reach(target: Target) {
  const talk = visit.value.find(({ who }) => who === target)
  if (talk) {
    settled = true
    sound.play('tap')
    return open(talk)
  }
  post()
  posted.value = true
  sound.play('won')
}
/** On a small screen the list would lie where the thumb walks. */
function go(target: Target) {
  if (!wide.matches) listed.value = false
  stage.value?.approach(target)
}
const lobby = { name: 'kaiwa', query: { place: props.place } }
function leaveTalk() {
  // The talk stays on screen until the page changes, so nobody else can be reached from here.
  if (single) void router.push(lobby)
  else close()
}
function fall() {
  close()
  flat.value = ready.value = failed.value = true
}
function wake() {
  sound.wake()
  sound.begin()
}

// The camera keeps both people in the part of the stage beside or above the dialogue.
const aside = window.matchMedia('(max-height: 560px) and (orientation: landscape)')
function measure() {
  const box = sheet.value?.getBoundingClientRect()
  if (!box) return
  cover.value = aside.matches ? { below: 0, right: 1 - box.left / innerWidth } : { below: 1 - box.top / innerHeight, right: 0 }
}
const size = new ResizeObserver(measure)
watch(sheet, (element) => {
  size.disconnect()
  if (element) size.observe(element)
})
let fading: ReturnType<typeof setTimeout> | undefined
watch([posted, failed], ([a, b]) => {
  clearTimeout(fading)
  if (a || b) fading = setTimeout(() => { posted.value = failed.value = false }, 6000)
})

onMounted(() => {
  wake()
  // After a reload the browser waits for a tap before it allows sound.
  window.addEventListener('pointerdown', wake, { once: true })
  window.addEventListener('keydown', wake, { once: true })
  if (single) open(single)
})
onUnmounted(() => {
  size.disconnect()
  clearTimeout(fading)
  close()
  window.removeEventListener('pointerdown', wake)
  window.removeEventListener('keydown', wake)
})
</script>

<template>
  <main class="street" :class="place">
    <h1 class="sr">{{ tr(title) }}</h1>
    <FlatTown v-if="flat" :place="place" :talks="visit" :talking="partner" :met="met" @reach="reach" />
    <TownStage v-else ref="stage" :place="place" :talks="visit" :hero="hero" :look="look" :talking="partner" :met="met" :errand="errand" :calm="calm" :cover="cover"
      @ready="ready = true" @reach="reach" @step="sound.play('step')" @rumble="sound.rumble" @lost="fall" />
    <div v-if="!ready" class="wait"><AppLoading :label="tr('Đang dựng cảnh…')" /></div>

    <div class="bar">
      <RouterLink :to="lobby">{{ tr('← Về trang Hội thoại') }}</RouterLink>
      <div class="controls">
        <SoundButtons :sound="sound" />
        <ToolButton v-if="!flat" icon="calm" :label="tr('Giảm động')" :pressed="calm" @click="calm = !calm" />
        <FullscreenButton />
      </div>
    </div>

    <details v-if="ready && !flat && !partner" class="tasks" :open="listed" @toggle="listed = ($event.target as HTMLDetailsElement).open">
      <summary>{{ tr('Việc ở đây') }} <b>{{ done }}/{{ tasks.length }}</b></summary>
      <ul>
        <li v-for="task in tasks" :key="task.id">
          <button v-if="task.id !== 'errand'" type="button" :class="{ done: task.done }" @click="go(task.id)">{{ task.label }}</button>
          <span v-else :class="{ done: task.done }">{{ task.label }}</span>
        </li>
      </ul>
    </details>

    <div v-if="partner" ref="sheet" class="sheet"><TalkPanel :key="partner" :talking="talking" @leave="leaveTalk" /></div>
    <p class="note" role="status">
      <span v-if="posted">{{ sender?.errand && say(sender.errand.done) }}</span>
      <span v-else-if="failed">{{ tr('Máy này chưa vẽ được cảnh 3D, nên bạn đang ở bản 2D.') }}</span>
    </p>
  </main>
</template>

<style scoped>
.street { position:fixed; inset:0; overflow:hidden; background:#bfe2f8 }
.festival { background:#33204f }
.festival .wait :deep(.app-loading) { color:#fff4db }
.sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%) }
.wait { position:absolute; inset:0; display:grid; place-items:center }
.bar { position:absolute; inset:0 0 auto; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left)); pointer-events:none }
.bar > * { pointer-events:auto }
.bar a, .controls :deep(button) { min-height:44px; border:0; border-radius:22px; background:#fffcf6ed; color:#2a2340; box-shadow:0 3px 12px #1a123f33 }
.bar a { display:inline-flex; align-items:center; padding:0 16px; font-size:15px; text-decoration:none }
.controls { display:flex; gap:6px }
.controls :deep([aria-pressed=true]) { background:#d8f4ea; color:#105f54 }
.tasks { position:absolute; left:max(12px,env(safe-area-inset-left)); top:max(66px,calc(env(safe-area-inset-top) + 56px)); width:min(262px,calc(100vw - 24px)); border-radius:18px; background:#fffcf6ed; color:#2a2340; box-shadow:0 3px 12px #1a123f33 }
.tasks:not([open]) { width:auto }
summary { display:flex; align-items:center; gap:10px; min-height:44px; padding:0 16px; font-weight:700; cursor:pointer; list-style:none }
summary::-webkit-details-marker { display:none }
summary b { color:#b7282e }
ul { margin:0; padding:0 8px 10px; list-style:none }
li > * { display:block; position:relative; width:100%; padding:6px 8px 6px 30px; border:0; border-radius:10px; background:none; color:inherit; font-size:15px; line-height:1.4; text-align:left }
li > *::before { content:''; position:absolute; left:8px; top:9px; width:13px; height:13px; border:2px solid #b9aa97; border-radius:50% }
li > .done { color:#0d5a4b }
li > .done::before { content:'✓'; border:0; top:5px; font-weight:700 }
li > button:hover { background:#f3e8dc }
.sheet { position:absolute; left:50%; bottom:max(14px,env(safe-area-inset-bottom)); display:flex; width:min(780px,calc(100vw - 20px)); transform:translateX(-50%) }
.sheet > :deep(*) { flex:1; min-width:0; max-height:min(58svh,560px) }
.note { position:absolute; left:50%; top:74px; margin:0; transform:translateX(-50%); width:max-content; max-width:calc(100vw - 24px) }
.note span { display:block; padding:12px 22px; border-radius:22px; background:#14705f; color:white; font-weight:700 }
.street :is(a,button,summary):focus-visible { outline:3px solid #137876; outline-offset:2px }
@media(max-width:600px) { .bar a { padding:0 12px; font-size:14px } }
@media(max-height:560px) and (orientation:landscape) {
  .sheet { left:auto; right:max(10px,env(safe-area-inset-right)); top:62px; bottom:10px; align-items:end; width:52vw; transform:none }
  .sheet > :deep(*) { max-height:100% }
}
</style>
