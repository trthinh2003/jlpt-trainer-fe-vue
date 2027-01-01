<script setup lang="ts">
import { defineAsyncComponent, h } from 'vue'
import type { Avatar, Hero } from '@/features/characters/avatars'
import type { Phase } from '../../shared/battle'
import type { Strike } from './strikes'
import { useStage } from '@/shared/engine/stage'
import BattleStage from './BattleStage.vue'

defineProps<{
  hero: Hero
  look: Avatar['styles'][Hero]
  phase: Phase
  strike: Strike | null
  forward: boolean
  bloom: number
  combo?: number
  reduced?: boolean
}>()
const { flat, broken } = useStage()
const BattleStage3D = defineAsyncComponent({
  loader: () => import('./BattleStage3D.vue'),
  loadingComponent: () => h('div', { class: 'stage loading' }),
  delay: 0,
  // The game stays playable on the 2D stage when the 3D files cannot load.
  onError: (_error, _retry, fail) => { broken.value = true; fail() },
})
</script>

<template>
  <BattleStage v-if="flat || broken" :hero="hero" :look="look" :phase="phase" :strike="strike" :forward="forward" :bloom="bloom" />
  <BattleStage3D v-else :hero="hero" :look="look" :phase="phase" :strike="strike" :combo="combo" :reduced="reduced" @lost="broken=true" />
</template>

<style scoped>
.loading { height:clamp(206px,46vw,390px); background:linear-gradient(#6cc3f7,#ffe1ec) }
@media(max-height:540px) and (orientation:landscape) {
  .loading { height:100%; min-height:200px }
}
</style>
