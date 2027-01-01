<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import type { Avatar, Hero } from '@/features/characters/avatars'
import type { Phase } from '../../shared/battle'
import type { Strike } from './strikes'
import { createBattleScene } from './battleScene'

const props = defineProps<{ hero: Hero; look: Avatar['styles'][Hero]; phase: Phase; strike: Strike | null; combo?: number; reduced?: boolean }>()
const emit = defineEmits<{ lost: [] }>()
const canvas = useTemplateRef('canvas')
let scene: ReturnType<typeof createBattleScene> | undefined
const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
const applyMotion = () => scene?.setStill(!!props.reduced || calm.matches)

onMounted(() => {
  try {
    scene = createBattleScene(canvas.value!, props.hero, { ...props.look }, () => emit('lost'))
  } catch {
    return emit('lost')
  }
  scene.finish(props.phase)
  scene.streak(props.combo ?? 0)
  applyMotion()
  calm.addEventListener('change', applyMotion)
})
onBeforeUnmount(() => {
  calm.removeEventListener('change', applyMotion)
  scene?.dispose()
})
watch(() => props.reduced, applyMotion)
watch(() => props.strike?.serial, serial => { if (serial && props.strike) scene?.strike(props.strike) })
watch(() => props.phase, phase => scene?.finish(phase))
watch(() => props.combo, (combo = 0) => scene?.streak(combo))
watch(() => [props.hero, props.look.cut, props.look.fabric, props.look.pin, props.look.print, props.look.attack].join(),
  () => scene?.dress(props.hero, { ...props.look }))
watch(() => [props.look.jump, props.look.tilt, props.look.color].join(), () => scene?.tune({ ...props.look }))
</script>

<template>
  <div class="stage" aria-hidden="true"><canvas ref="canvas"></canvas></div>
</template>

<style scoped>
.stage { position:relative; overflow:hidden; height:clamp(206px,46vw,390px); background:linear-gradient(#6cc3f7,#ffe1ec) }
canvas { position:absolute; inset:0; width:100%; height:100%; display:block }
@media(max-height:540px) and (orientation:landscape) {
  /* Keep the fighters in view while long results scroll beside them. */
  .stage { position:sticky; top:0; height:100%; min-height:200px; max-height:100dvh }
}
</style>
