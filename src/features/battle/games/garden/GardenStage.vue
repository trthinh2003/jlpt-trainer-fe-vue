<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { Hero, Look } from '@/features/characters/avatars'
import type { GardenState } from './garden'
import type { createGardenScene } from './gardenScene'
import WordCard from './WordCard.vue'

const props = defineProps<{ hero: Hero; look: Look; state: GardenState | null; reduced: boolean }>()
const emit = defineEmits<{ poke: [] }>()
const emojis = ['🌺', '🌻', '🌷', '🪻', '🌸', '💠']
const canvas = useTemplateRef('canvas')
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
const broken = ref(false)
const ready = ref(false)
const open = ref(-1)
let scene: ReturnType<typeof createGardenScene> | undefined

const applyMotion = () => scene?.setStill(props.reduced || calm.matches)
function toggle(index: number) {
  open.value = open.value === index ? -1 : index
  emit('poke')
  if (!props.reduced && !calm.matches) scene?.poke(index)
}
function close() {
  scene?.dispose()
  scene = undefined
}
function lost() {
  broken.value = true
  close()
}
function escape(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = -1
}

onMounted(async () => {
  calm.addEventListener('change', applyMotion)
  window.addEventListener('keydown', escape)
  try {
    const { createGardenScene } = await import('./gardenScene')
    if (!canvas.value) return
    scene = createGardenScene(canvas.value, props.hero, props.look, lost)
    scene.show(props.state)
    applyMotion()
    ready.value = true
  } catch {
    lost()
  }
})
watch(() => props.reduced, applyMotion)
watch(() => props.state, next => {
  open.value = -1
  scene?.show(next)
}, { flush: 'post' })
onBeforeUnmount(() => {
  calm.removeEventListener('change', applyMotion)
  window.removeEventListener('keydown', escape)
  close()
})
</script>

<template>
  <div class="stage" :class="{ broken }" role="group" :aria-label="tr('Vườn từ vựng')">
    <canvas v-if="!broken" ref="canvas" aria-hidden="true"></canvas>
    <template v-if="state && (ready || broken)">
      <template v-for="(plant, i) in state.bed" :key="i">
        <button v-if="plant.bloomed" type="button" class="flower" :aria-expanded="open === i" :aria-label="tr('Xem lại ') + plant.word"
          :style="{ left:'var(--x'+i+')', top:'var(--y'+i+')' }" @click="toggle(i)">
          <span v-if="broken" class="emoji" aria-hidden="true">{{ emojis[i] }}</span>
          <span class="tag" lang="ja">{{ plant.word }}</span>
        </button>
        <span v-else-if="broken" class="flower" :class="{ now: i === state.current }" aria-hidden="true"><span class="emoji">🌱</span></span>
      </template>
    </template>
    <div v-else-if="broken" class="cover" aria-hidden="true">🌺 🌻 🌷 🪻 🌸</div>
    <section v-if="state?.bed[open]" class="note" :aria-label="tr('Thẻ từ')">
      <button type="button" class="close" :aria-label="tr('Đóng thẻ từ')" @click="open = -1">×</button>
      <WordCard :word="state.bed[open]" />
    </section>
  </div>
</template>

<style scoped>
.stage { position:relative; overflow:hidden; height:clamp(236px,49vw,500px); container-type:size; background:#a9e283 }
canvas { display:block; position:absolute; inset:0; width:100%; height:100% }
.flower {
  position:absolute; transform:translate(-50%,-82%); display:flex; flex-direction:column; justify-content:flex-end; align-items:center;
  width:clamp(56px,17cqw,190px); height:clamp(64px,31cqh,300px); padding:0; border:0; background:none; cursor:pointer; touch-action:manipulation;
}
.tag {
  max-width:100%; padding:2px 10px; border-radius:10px; border:2px solid #c98f5c; background:#fff6e3; color:#5b3522; box-shadow:0 2px 0 #a8703f66;
  font-size:clamp(13px,2.1cqw,22px); font-weight:700; line-height:1.35; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
}
.flower:hover .tag, .flower[aria-expanded=true] .tag { background:#ffe49e }
.note {
  position:absolute; z-index:2; left:50%; top:50%; transform:translate(-50%,-50%); width:min(380px,92cqw); max-height:94cqh; overflow:auto;
  padding:16px 18px; border-radius:20px; border:3px solid #f3c6d2; background:#fffdf7; box-shadow:0 14px 34px #4a22543d;
}
.close { position:absolute; right:4px; top:4px; width:44px; height:44px; border:0; border-radius:50%; background:none; color:#713844; font-size:26px; line-height:1; cursor:pointer }
.broken { background:linear-gradient(#9bdcff,#d6f1ff 26%,#a9e283 26%,#8fd06f); display:grid; grid-template-columns:repeat(3,1fr); place-items:center; align-content:space-evenly; padding-top:9cqh }
.broken .flower { position:static; transform:none; height:auto; min-height:64px }
.emoji { font-size:clamp(34px,15cqh,84px); line-height:1.1 }
.now { filter:drop-shadow(0 0 8px #fff) }
.cover { grid-column:1/-1; font-size:clamp(30px,9cqw,70px) }
</style>
