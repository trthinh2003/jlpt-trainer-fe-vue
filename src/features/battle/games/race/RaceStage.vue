<script setup lang="ts">
import { choiceLabels, meaningsReady } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { Cue } from '@/shared/audio/cues'
import type { Hero, Look } from '@/features/characters/avatars'
import type { BattleAnswer, Phase } from '../../shared/battle'
import { kmh, laneCount } from './race'
import RaceMap from './RaceMap.vue'
import type { createRaceScene, Seat } from './raceScene'
import type { TrackName } from './trackNames'

const props = defineProps<{
  hero: Hero
  looks: Record<Hero, Look>
  rivals: Hero[]
  track: TrackName
  seat: Seat
  phase: Phase
  question: { id: number | string; choices: string[] } | null
  last: BattleAnswer | null
  steps: number
  others: number[]
  disabled: boolean
  reduced: boolean
}>()
const emit = defineEmits<{ answer: [id: string | number, choice: string]; lane: [lane: number | null]; cue: [cue: Cue]; motor: [speed: number | null] }>()
const canvas = useTemplateRef('canvas')
const gauge = useTemplateRef('gauge')
const rush = useTemplateRef('rush')
const count = ref<number | null>(null)
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
const fallback = ref(false)
let scene: ReturnType<typeof createRaceScene> | undefined
let shown = -1
/** A lane picked before the road has loaded. */
let early: number | null = null
const still = () => props.reduced || calm.matches
const enabled = computed(() => !!props.question && !props.disabled)
const label = computed(() => props.phase === 'won' ? tr('Đường đua · Về đích') : tr('Đường đua'))

function pass(lane: number) {
  const q = props.question
  if (q && enabled.value) emit('answer', q.id, q.choices[lane])
}
/** Without animation there is no road to drive, so picking a lane answers at once. */
function steer(lane: number) {
  if (!enabled.value) return
  if (still() || fallback.value) pass(lane)
  else if (scene) scene.steer(lane)
  else {
    early = lane
    emit('lane', lane)
  }
}
defineExpose({ steer })

function speed(value: number) {
  const driving = props.phase === 'playing' || props.phase !== 'ready' && props.phase !== 'lost' && value > 1
  emit('motor', driving && !still() ? value : null)
  rush.value?.style.setProperty('opacity', String(Math.min(1, Math.max(0, (value - 29) / 17))))
  const next = kmh(value)
  if (next === shown || !gauge.value) return
  shown = next
  gauge.value.style.setProperty('--speed', String(Math.min(1, next / 250)))
  gauge.value.firstElementChild!.textContent = String(next)
}
function countdown(value: number | null) {
  count.value = value
  if (value !== null) emit('cue', value ? 'three' : 'go')
}
function changeLane(lane: number | null) {
  emit('lane', lane)
  if (lane !== null) emit('cue', 'lane')
}
function applyMotion() {
  scene?.setStill(still())
  if (still()) emit('motor', null)
}
function key(event: KeyboardEvent) {
  if (!enabled.value || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing || event.defaultPrevented) return
  if (/^[1-4]$/.test(event.key)) {
    event.preventDefault()
    if (!event.repeat) steer(Number(event.key) - 1)
    return
  }
  if (still() || !scene) return
  const name = event.key.length === 1 ? event.key.toLowerCase() : event.key
  const by = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1, ArrowUp: 0, w: 0 }[name]
  if (by === undefined) return
  event.preventDefault()
  scene.nudge(by)
}
function tap(event: PointerEvent) {
  const { left, width } = canvas.value!.getBoundingClientRect()
  steer(Math.floor((event.clientX - left) / width * laneCount))
}
function close() {
  emit('motor', null)
  scene?.dispose()
  scene = undefined
}
function lost() {
  fallback.value = true
  early = null
  emit('lane', null)
  close()
}
onMounted(async () => {
  calm.addEventListener('change', applyMotion)
  // Before the number keys of the other games, which answer without driving.
  window.addEventListener('keydown', key, true)
  try {
    const [{ createRaceScene }] = await Promise.all([import('./raceScene'), meaningsReady()])
    if (!canvas.value) return
    scene = createRaceScene(canvas.value, props.hero, props.looks[props.hero], props.looks, props.rivals, props.track,
      { pass, speed, lost, count: countdown, lane: changeLane })
    applyMotion()
    scene.setSeat(props.seat)
    scene.setPhase(props.phase)
    scene.standings(props.steps, props.others)
    if (props.question) scene.question(choiceLabels(props.question.choices))
    scene.enable(enabled.value)
    if (early !== null) steer(early)
  } catch {
    lost()
  }
})
watch(() => props.reduced, applyMotion)
watch(() => props.seat, seat => scene?.setSeat(seat))
watch([() => props.question, () => props.phase, enabled], ([question, phase, active], [previous, before]) => {
  if (question?.id !== previous?.id) early = null
  if (previous && props.last && question?.id !== previous.id && phase !== 'timeout') scene?.result(props.last.right, props.last.special)
  scene?.standings(props.steps, props.others)
  scene?.setPhase(phase)
  if (question?.id !== previous?.id || before !== phase) scene?.question(question ? choiceLabels(question.choices) : null)
  scene?.enable(active)
  if (before === 'playing' && phase !== 'playing') canvas.value?.scrollIntoView({ block: 'nearest' })
}, { flush: 'post' })
onBeforeUnmount(() => {
  calm.removeEventListener('change', applyMotion)
  window.removeEventListener('keydown', key, true)
  close()
})
</script>

<template>
  <div class="stage" role="group" :aria-label="label">
    <canvas v-if="!fallback" ref="canvas" aria-hidden="true" @pointerdown="tap"></canvas>
    <div v-else class="fallback">{{ question ? tr('Chọn đáp án để tăng tốc') : label }}</div>
    <div ref="rush" class="rush" aria-hidden="true"></div>
    <div v-if="count !== null && phase === 'playing' && !reduced" :key="count" class="count" :class="{ go: !count }" aria-hidden="true">{{ count || 'GO!' }}</div>
    <template v-if="phase !== 'ready'">
      <RaceMap :hero="hero" :rivals="rivals" :steps="steps" :others="others" />
      <div v-if="!fallback && !reduced && phase === 'playing'" ref="gauge" class="gauge" aria-hidden="true"><b>0</b><small>km/h</small></div>
    </template>
  </div>
</template>

<style scoped>
.stage { position:relative; overflow:hidden; container-type:size; height:clamp(260px,52vw,520px); background:linear-gradient(#4eaef2,#d9f1fb 55%,#9ad873) }
canvas { display:block; position:absolute; inset:0; width:100%; height:100%; touch-action:manipulation }
.rush { position:absolute; inset:0; opacity:0; pointer-events:none; background:radial-gradient(ellipse 62% 66% at 50% 52%,transparent 62%,#ffffff38 82%,#8ff2ff66 100%) }
.count {
  position:absolute; inset:0; display:grid; place-content:center; pointer-events:none; color:#fffdf6; font-size:clamp(84px,24cqh,190px); font-weight:900; line-height:1;
  -webkit-text-stroke:.09em #33264a; paint-order:stroke fill; text-shadow:0 .07em 0 #e8505b; animation:pop .45s cubic-bezier(.2,1.6,.4,1) both;
}
.count.go { color:#ffd76a; animation:burst .8s ease-out both }
@keyframes pop { from { opacity:0; transform:scale(2.1) } }
@keyframes burst { 0% { opacity:0; transform:scale(.4) } 25% { opacity:1; transform:scale(1.15) } 60% { opacity:1; transform:scale(1) } to { opacity:0; transform:scale(1.5) } }
.gauge {
  --speed:0; position:absolute; right:max(40px,5cqw); bottom:max(8px,2cqh); width:clamp(66px,9cqw,108px); aspect-ratio:1; border-radius:50%;
  display:grid; place-content:center; justify-items:center; color:#fff; line-height:1;
  background:radial-gradient(circle,#2f2449 61%,transparent 62%),conic-gradient(from 225deg,#6ff0c4,#ffe36b calc(var(--speed)*150deg),#ff5f86 calc(var(--speed)*270deg),#ffffff3d 0 270deg,transparent 0);
}
.gauge b { font-size:clamp(20px,2.9cqw,34px) }
.gauge small { font-size:11px; font-weight:700; opacity:.8 }
.fallback { display:grid; place-content:center; height:100%; padding:0 20%; color:white; font-size:clamp(16px,2vw,26px); font-weight:700; text-align:center; text-shadow:0 2px 6px #26508a }
@container (max-width:520px) { .gauge { right:38px } }
</style>
