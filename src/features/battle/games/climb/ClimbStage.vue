<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import type { Outfit } from './outfits'
import { heartsOf } from './climb'
import type { Phase } from '../../shared/battle'
import { useStage } from '@/shared/engine/stage'
import { stepOf, topStep } from '../../shared/battle'

const props = defineProps<{
  outfit: Outfit
  health: number[]
  phase: Phase
  /** Number of accepted answers. Each increase plays one move. */
  turns: number
  /** Changes when a new or saved round opens. */
  round: number
  reduced?: boolean
}>()
type Scene = ReturnType<typeof import('./climbScene')['createClimbScene']>
const { broken } = useStage()
const canvas = useTemplateRef('canvas')
const rung = computed(() => stepOf(props.health))
let scene: Scene | undefined
let gone = false
let previous = 0
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
const applyMotion = () => scene?.setStill(!!props.reduced || calm.matches)

onMounted(async () => {
  calm.addEventListener('change', applyMotion)
  try {
    const { createClimbScene } = await import('./climbScene')
    if (gone || !canvas.value) return
    scene = createClimbScene(canvas.value, () => { broken.value = true }, props.outfit)
    scene.sync(rung.value, props.phase)
    applyMotion()
  } catch {
    broken.value = true
  }
})
function close() {
  gone = true
  scene?.dispose()
  scene = undefined
}
onBeforeUnmount(() => {
  calm.removeEventListener('change', applyMotion)
  close()
})
watch(broken, value => { if (value) close() })
watch(() => props.reduced, applyMotion)
watch(() => props.outfit, next => scene?.dress(next))
watch(() => [props.round, props.turns, props.phase] as const, ([round, turns, phase], [oldRound, oldTurns]) => {
  if (round !== oldRound || turns < oldTurns) scene?.sync(rung.value, phase)
  else if (turns > oldTurns) {
    const now = performance.now()
    scene?.answer(rung.value, heartsOf(props.health), phase, now - previous < 800)
    previous = now
  } else scene?.finish(phase)
})
</script>

<template>
  <div class="stage" aria-hidden="true">
    <canvas v-if="!broken" ref="canvas"></canvas>
    <ol v-else>
      <li v-for="n in topStep" :key="n" :class="{ done: n <= rung }">{{ n === rung ? '🐒' : n === topStep ? '🏆' : '🍌' }}</li>
    </ol>
  </div>
</template>

<style scoped>
.stage { position:relative; overflow:hidden; height:clamp(236px,54vw,440px); background:linear-gradient(#7fd6ff,#dff8e6) }
canvas { position:absolute; inset:0; width:100%; height:100%; display:block }
ol { display:flex; align-items:end; justify-content:center; gap:2%; height:100%; margin:0; padding:20px; list-style:none; font-size:clamp(16px,4vw,30px) }
li { border-bottom:4px solid #9a6240 }
li:nth-child(1) { margin-bottom:0 } li:nth-child(2) { margin-bottom:4% } li:nth-child(3) { margin-bottom:8% } li:nth-child(4) { margin-bottom:12% } li:nth-child(5) { margin-bottom:16% }
li:nth-child(6) { margin-bottom:20% } li:nth-child(7) { margin-bottom:24% } li:nth-child(8) { margin-bottom:28% } li:nth-child(9) { margin-bottom:32% } li:nth-child(10) { margin-bottom:36% }
.done { border-color:#4f9f52 }
@media(max-height:540px) and (orientation:landscape) {
  .stage { position:sticky; top:0; height:100%; min-height:200px; max-height:calc(100dvh - 96px) }
}
</style>
