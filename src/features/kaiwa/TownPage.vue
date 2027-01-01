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
import { computed, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FlatTown from './FlatTown.vue'
import { useProgress } from './progress'
import type { Cover, Target } from './scene/townScene'
import TalkPanel from './TalkPanel.vue'
import { personIds, talks } from './talks'
import TownStage from './TownStage.vue'
import { useTalking } from './useTalking'

const route = useRoute()
const router = useRouter()
const { currentUser } = useSession()
const { hero, look } = useAvatar()
const { progress, finish, post } = useProgress(currentUser.value?.userId ?? guestId)
const sound = useGameSound('kaiwa')
useFullscreen()

const flat = ref(route.query.view === 'flat')
/** Opened from the card of one person, so the page closes with that conversation. */
const single = flat.value ? personIds.find(id => id === route.query.with) : undefined
const failed = ref(false)
const ready = ref(flat.value)
const calm = ref(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
const listed = ref(window.matchMedia('(min-width: 900px) and (min-height: 600px)').matches)
const posted = ref(false)
const cover = ref<Cover>({ below: 0, right: 0 })
const stage = useTemplateRef('stage')
const sheet = useTemplateRef('sheet')

const met = computed(() => personIds.filter(id => progress.value.slips[id] !== undefined))
const errand = computed(() => !flat.value && progress.value.slips.officer !== undefined && !progress.value.posted)
const tasks = computed(() => [
  ...personIds.map(id => ({ id: id as Target, label: say(talks[id].task), done: met.value.includes(id) })),
  ...(progress.value.slips.officer === undefined || flat.value ? [] : [{ id: 'postbox' as Target, label: say(talks.officer.errand!.task), done: progress.value.posted }]),
])
const done = computed(() => tasks.value.filter(task => task.done).length)

const talking = useTalking({
  player: () => isBoy(hero.value) ? 'boy' : 'girl',
  act: (manner, answering) => stage.value?.act(manner, answering),
  judged: natural => sound.play(natural ? 'hit' : 'miss'),
  finish(id, slips) {
    finish(id, slips)
    sound.play('won')
  },
})
const { id: partner, speaking, open, close } = talking
watch(speaking, sound.hush)

function reach(target: Target) {
  if (target !== 'postbox') {
    sound.play('tap')
    return open(target)
  }
  post()
  posted.value = true
  sound.play('won')
}
function leaveTalk() {
  close()
  if (single) void router.push({ name: 'kaiwa' })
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
  <main class="street">
    <h1 class="sr">{{ tr('Phố trước ga') }}</h1>
    <FlatTown v-if="flat" :talking="partner" :met="met" @reach="reach" />
    <TownStage v-else ref="stage" :hero="hero" :look="look" :talking="partner" :met="met" :errand="errand" :calm="calm" :cover="cover"
      @ready="ready = true" @reach="reach" @step="sound.play('step')" @lost="fall" />
    <div v-if="!ready" class="wait"><AppLoading :label="tr('Đang dựng phố…')" /></div>

    <div class="bar">
      <RouterLink :to="{ name: 'kaiwa' }">{{ tr('← Về trang Hội thoại') }}</RouterLink>
      <div class="controls">
        <SoundButtons :sound="sound" />
        <ToolButton v-if="!flat" icon="calm" :label="tr('Giảm động')" :pressed="calm" @click="calm = !calm" />
        <FullscreenButton />
      </div>
    </div>

    <details v-if="ready && !flat && !partner" class="tasks" :open="listed" @toggle="listed = ($event.target as HTMLDetailsElement).open">
      <summary>{{ tr('Việc trong phố') }} <b>{{ done }}/{{ tasks.length }}</b></summary>
      <ul>
        <li v-for="task in tasks" :key="task.id">
          <button v-if="task.id !== 'postbox'" type="button" :class="{ done: task.done }" @click="stage?.approach(task.id)">{{ task.label }}</button>
          <span v-else :class="{ done: task.done }">{{ task.label }}</span>
        </li>
      </ul>
    </details>

    <div v-if="partner" ref="sheet" class="sheet"><TalkPanel :key="partner" :talking="talking" @leave="leaveTalk" /></div>
    <p class="note" role="status">
      <span v-if="posted">{{ say(talks.officer.errand!.done) }}</span>
      <span v-else-if="failed">{{ tr('Máy này chưa vẽ được cảnh 3D, nên bạn đang ở bản 2D.') }}</span>
    </p>
  </main>
</template>

<style scoped>
.street { position:fixed; inset:0; overflow:hidden; background:#bfe2f8 }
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
