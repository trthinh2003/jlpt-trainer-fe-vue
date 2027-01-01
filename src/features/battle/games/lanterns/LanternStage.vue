<script setup lang="ts">
import { choiceLabels } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { Hero, Look } from '@/features/characters/avatars'
import type { BattleAnswer, Phase } from '../../shared/battle'
import type { createLanternScene } from './lanternScene'

const props = defineProps<{
  hero: Hero
  look: Look
  phase: Phase
  question: { id: number | string; choices: string[] } | null
  last: BattleAnswer | null
  disabled: boolean
  reduced: boolean
}>()
const emit = defineEmits<{ answer: [id: string | number, choice: string] }>()
const canvas = useTemplateRef('canvas')
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
const fallback = ref(false)
const ready = ref(false)
let scene: ReturnType<typeof createLanternScene> | undefined
const still = () => props.reduced || calm.matches
const enabled = computed(() => !!props.question && !props.disabled)
const stageLabel = computed(() => {
  if (props.phase === 'won') return tr('Đèn lồng · Ăn mừng chiến thắng')
  if (props.phase === 'timeout') return tr('Đèn lồng · Hết giờ')
  if (props.phase === 'lost') return tr('Đèn lồng · Hết lượt')
  return tr('Đèn lồng')
})
function collect(index: number) {
  const q = props.question
  if (q && enabled.value) emit('answer', q.id, q.choices[index])
}
function choose(index: number) {
  if (still() || !scene) collect(index)
  else scene.go(index)
}
function applyMotion() {
  scene?.setStill(still())
}
function key(event: KeyboardEvent) {
  const name = event.key.length === 1 ? event.key.toLowerCase() : event.key
  if (event.type === 'keyup') {
    scene?.key(name, false)
    return
  }
  if (!enabled.value || still() || !scene || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
  if (!['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','w','a','s','d'].includes(name)) return
  event.preventDefault()
  if (!event.repeat) scene.key(name, true)
}
function stop() { scene?.stop() }
function close() {
  scene?.dispose()
  scene = undefined
}
function lost() {
  fallback.value = true
  close()
}
onMounted(async () => {
  calm.addEventListener('change', applyMotion)
  window.addEventListener('keydown', key)
  window.addEventListener('keyup', key)
  window.addEventListener('blur', stop)
  try {
    const { createLanternScene } = await import('./lanternScene')
    if (!canvas.value) return
    scene = createLanternScene(canvas.value, props.hero, props.look, collect, lost)
    scene.setPhase(props.phase)
    scene.enable(enabled.value)
    applyMotion()
    ready.value = true
  } catch {
    lost()
  }
})
watch(() => props.reduced, applyMotion)
watch([enabled, () => props.question, () => props.phase], ([active, question, phase], [, previous, oldPhase]) => {
  if (question?.id !== previous?.id) {
    // Use the old choices, even if the response already contains a different question.
    if (previous && props.last && phase !== 'timeout' && !still()) {
      scene?.feedback(previous.choices.indexOf(props.last.choice), props.last.right)
    }
    scene?.reset()
  }
  scene?.setPhase(phase)
  scene?.enable(active)
  if (oldPhase === 'playing' && phase !== 'playing') canvas.value?.scrollIntoView({ block: 'nearest' })
}, { flush: 'post' })
onBeforeUnmount(() => {
  calm.removeEventListener('change', applyMotion)
  window.removeEventListener('keydown', key)
  window.removeEventListener('keyup', key)
  window.removeEventListener('blur', stop)
  close()
})
</script>

<template>
  <div class="stage" role="group" :aria-label="stageLabel">
    <canvas v-if="!fallback" ref="canvas" aria-hidden="true"></canvas>
    <div v-else class="fallback">🏮 ✦ 🏮<br>{{ question ? tr('Chạm vào đáp án để thắp đèn') : stageLabel }}</div>
    <template v-if="ready && !fallback && question">
      <button v-for="(choice, i) in choiceLabels(question.choices)" :key="i" :disabled="disabled"
        :style="{ left: 'var(--x'+i+')', top: 'var(--y'+i+')' }"
        :aria-label="choice" :title="choice" @click="choose(i)">
        <kbd aria-hidden="true">{{ i + 1 }}</kbd>
        <span>{{ choice }}</span>
      </button>
    </template>
  </div>
</template>

<style scoped>
.stage { position:relative; overflow:hidden; height:clamp(236px,49vw,480px); background:linear-gradient(#302757,#50529a,#318ca1) }
canvas { display:block; position:absolute; inset:0; width:100%; height:100% }
button {
  position:absolute; transform:translate(-50%,-24%); border-radius:16px; border:2px solid #ffda89;
  display:flex; gap:6px; align-items:center; justify-content:center;
  font-size:clamp(13px,1.6cqw,19px); font-weight:bold; line-height:1.2; padding:5px 8px;
  width:max-content; max-width:min(32cqw,42cqh); min-width:44px; min-height:44px; color:#fffdf6; background:#301f49f5;
  box-shadow:0 4px 0 #31163569; touch-action:manipulation;
}
/* Include the floating lamp itself in the touch target. */
button::before { content:""; position:absolute; inset:auto 0 100%; height:min(14cqh,12cqw) }
kbd { font:700 14px system-ui; color:#302643; background:#ffda89; border-radius:50%; min-width:24px; line-height:24px }
button span { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; overflow-wrap:anywhere }
@container (max-width:700px) or (max-height:470px) {
  button span { display:none }
  button { border-radius:50%; padding:0 }
  kbd { color:inherit; background:none; font-size:18px }
}
button:hover, button:focus-visible { color:#35244e; background:#ffe49e }
.fallback { display:grid; align-content:center; height:100%; color:white; font-size:clamp(16px,2vw,26px); text-align:center }
</style>
