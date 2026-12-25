<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import type { Hero, Look } from '../../logic/avatars'
import { createMirrorScene } from '../../three/mirrorScene'

const props = defineProps<{ hero: Hero; look: Look }>()
const emit = defineEmits<{ lost: [] }>()
const canvas = useTemplateRef('canvas')
let scene: ReturnType<typeof createMirrorScene> | undefined

onMounted(() => {
  try {
    scene = createMirrorScene(canvas.value!, () => emit('lost'))
    scene.dress(props.hero, { ...props.look })
    scene.setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  } catch {
    emit('lost')
  }
})
onBeforeUnmount(() => scene?.dispose())
watch(() => [props.hero, props.look.cut, props.look.fabric, props.look.pin, props.look.print].join(),
  () => scene?.dress(props.hero, { ...props.look }))
</script>

<template>
  <div class="live" aria-hidden="true"><canvas ref="canvas"></canvas></div>
</template>

<style scoped>
.live, canvas { position:absolute; inset:0; width:100%; height:100%; display:block }
</style>
