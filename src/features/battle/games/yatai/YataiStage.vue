<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { Hero, Look } from '@/features/characters/avatars'
import { picture } from './art'
import type { DishId } from './dishes'
import DishPicture from './DishPicture.vue'
import { guests } from './guests'
import type { NightState } from './night'
import RubyText from '@/shared/components/RubyText.vue'
import type { createStallScene } from './stallScene'

const props = defineProps<{ hero: Hero; look: Look; state: NightState | null; open: boolean; speaking: boolean; reduced: boolean }>()
const canvas = useTemplateRef('canvas')
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
const broken = ref(false)
let scene: ReturnType<typeof createStallScene> | undefined

const visit = computed(() => props.open && props.state && props.state.phase !== 'done' ? props.state.visits[props.state.current] : undefined)
const line = computed(() => {
  if (!visit.value) return ''
  const { hello, thanks } = guests[visit.value.guest]
  return props.state!.phase === 'served' ? thanks : props.state!.reply?.text ?? hello
})
const tray = computed(() => Object.entries(props.state?.tray ?? {}) as [DishId, number][])

const show = () => scene?.show(props.open ? props.state : null)
const applyMotion = () => scene?.setStill(props.reduced || calm.matches)
function close() {
  scene?.dispose()
  scene = undefined
}
function lost() {
  broken.value = true
  close()
}

onMounted(async () => {
  calm.addEventListener('change', applyMotion)
  try {
    const { createStallScene } = await import('./stallScene')
    if (!canvas.value) return
    scene = createStallScene(canvas.value, props.hero, props.look, lost)
    show()
    applyMotion()
  } catch {
    lost()
  }
})
watch(() => props.reduced, applyMotion)
watch([() => props.state, () => props.open], show, { flush: 'post' })
watch(() => props.speaking, on => scene?.talk(on))
onBeforeUnmount(() => {
  calm.removeEventListener('change', applyMotion)
  close()
})
</script>

<template>
  <div class="stage" :class="{ broken }" role="group" :aria-label="tr('Quán đêm yêu quái')">
    <canvas v-if="!broken" ref="canvas" aria-hidden="true"></canvas>
    <template v-else>
      <img v-if="visit && picture(visit.guest)" :key="visit.guest" class="guest" :src="picture(visit.guest)" alt="">
      <div class="counter" aria-hidden="true">
        <template v-for="[id, n] in tray" :key="id"><span v-for="i in n" :key="i"><DishPicture :dish="id" /></span></template>
      </div>
    </template>
    <div aria-live="polite"><p v-if="visit" :key="line" class="bubble"><RubyText :text="line" /></p></div>
  </div>
</template>

<style scoped>
.stage { position:relative; overflow:hidden; height:clamp(236px,49vw,500px); container-type:size; background:#2a1d55 }
canvas { display:block; position:absolute; inset:0; width:100%; height:100% }
.bubble {
  position:absolute; left:67%; top:4cqh; transform:translateX(-50%); width:max-content; max-width:62cqw; margin:0; padding:2px 18px 7px; border-radius:20px;
  background:#fffaf0; color:#3a2358; font-size:clamp(14px,2.5cqw,24px); font-weight:700; line-height:1.85; text-align:center; box-shadow:0 5px 18px #1a0f3580; animation:pop .28s ease-out;
}
.bubble::after { content:''; position:absolute; left:54%; bottom:-11px; border:solid transparent; border-width:12px 4px 0 14px; border-top-color:#fffaf0 }
@container (max-height:260px) {
  .bubble { top:2cqh; padding:1px 14px 5px; font-size:13px; line-height:1.75 }
}
@keyframes pop { from { transform:translateX(-50%) scale(.7); opacity:0 } }
.broken { background:radial-gradient(circle at 78% 24%,#ffeec2 0 6cqh,#ffeec224 6.4cqh 13cqh,#0000 13.4cqh),linear-gradient(#1b1745,#54377f 62%,#c4727e) }
.guest { position:absolute; left:50%; bottom:14cqh; transform:translateX(-50%); height:64cqh }
.counter { position:absolute; inset:auto 0 0; height:26cqh; display:flex; align-items:end; justify-content:center; padding:0 3cqw 13cqh; background:linear-gradient(#0000 11cqh,#d58c55 11cqh 14cqh,#9b5636 14cqh) }
.counter span { width:15cqh; height:15cqh; margin-inline:-1cqh }
</style>
