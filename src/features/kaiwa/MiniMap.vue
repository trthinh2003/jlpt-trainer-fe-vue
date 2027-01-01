<script lang="ts">
import type { Point } from './scene/plan'
import type { Target } from './scene/townScene'

export interface Mark extends Point { id: Target; met: boolean }
/** How far the picture of a place reaches beyond its bounds, and to both sides of its middle. */
export const beyond = 7, aside = 11
</script>

<script setup lang="ts">
import { shallowRef } from 'vue'
import { picture } from './pictures'
import type { PlaceId } from './places'
import { stages } from './scene/stages'

const props = defineProps<{ place: PlaceId; marks: Mark[] }>()
const { start, bounds } = stages[props.place].plan
const here = shallowRef({ x: start.x, z: start.z, facing: 0, view: 0 })

const near = (a: number, b: number) => Math.abs(a - b) < .01
/** The far end of the street is at the top, whichever way the player looks. */
function show({ x, z }: Point, yaw: number, eye: number) {
  const next = { x, z, facing: 180 - yaw * 180 / Math.PI, view: -eye * 180 / Math.PI }, now = here.value
  if (!near(next.x, now.x) || !near(next.z, now.z) || !near(next.facing, now.facing) || !near(next.view, now.view)) here.value = next
}
/** Somebody beyond the rim waits on it, in their direction. */
function spot({ x, z }: Point) {
  const dx = x - here.value.x, dz = z - here.value.z, away = Math.hypot(dx, dz), k = Math.min(1, 5.9 / (away || 1))
  return `translate(${dx * k} ${dz * k}) scale(${k < 1 ? .8 : 1})`
}
defineExpose({ show })
</script>

<template>
  <svg class="map" viewBox="-7 -7 14 14" aria-hidden="true">
    <image :href="picture(`${place}-map`)" :x="-aside" :y="bounds.far - beyond" :width="aside * 2" :height="bounds.near - bounds.far + beyond * 2" :transform="`translate(${-here.x} ${-here.z})`" />
    <path class="view" d="M0 0L-3.3-5.2A6.2 6.2 0 0 1 3.3-5.2Z" :transform="`rotate(${here.view})`" />
    <g v-for="mark in marks" :key="mark.id" :class="[mark.id, { met: mark.met }]" :transform="spot(mark)">
      <rect v-if="mark.id === 'errand'" x="-.65" y="-.65" width="1.3" height="1.3" transform="rotate(45)" />
      <template v-else><circle r=".82" /><path v-if="mark.met" d="M-.36.02L-.08.32L.4-.28" /></template>
    </g>
    <path class="me" d="M0-1.35L1 1.05L0 .55L-1 1.05Z" :transform="`rotate(${here.facing})`" />
  </svg>
</template>

<style scoped>
.map { display:block; border:3px solid #fffcf6; border-radius:50%; background:#8d86a6; box-shadow:0 3px 12px #1a123f4d; pointer-events:none }
.view { fill:#fff; opacity:.42 }
g { fill:#ffcf55; stroke:#2a2340; stroke-width:.24 }
.met { fill:#1c8d76; stroke:#fff }
.met path { fill:none; stroke-width:.28; stroke-linecap:round; stroke-linejoin:round }
.errand { fill:#e0464d; stroke:#fff }
.me { fill:#b7282e; stroke:#fff; stroke-width:.3; stroke-linejoin:round }
</style>
