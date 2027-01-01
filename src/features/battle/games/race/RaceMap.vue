<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed } from 'vue'
import { presets, type Hero } from '@/features/characters/avatars'
import { topStep } from '../../shared/battle'

const props = defineProps<{ hero: Hero; rivals: Hero[]; steps: number; others: number[] }>()
const racers = computed(() => [
  ...props.rivals.map((name, i) => ({ name, steps: props.others[i], me: false })),
  { name: props.hero, steps: props.steps, me: true },
].map(racer => ({ ...racer, at: Math.min(1, racer.steps / topStep) })))
const order = computed(() => [...racers.value].sort((a, b) => b.steps - a.steps || Number(b.me) - Number(a.me)))
</script>

<template>
  <div class="map">
    <ol :aria-label="tr('Thứ hạng')">
      <li v-for="(racer, i) in order" :key="racer.name" :class="{ me: racer.me }"><b>{{ i + 1 }}</b><i :style="{ background: presets[racer.name].color }" />{{ racer.name }}</li>
    </ol>
    <div class="line" aria-hidden="true">
      <span v-for="racer in racers" :key="racer.name" :class="{ me: racer.me }" :style="{ '--at': racer.at, '--paint': presets[racer.name].color }">{{ racer.name[0] }}</span>
    </div>
  </div>
</template>

<style scoped>
.map { position:absolute; inset:0; pointer-events:none; color:#fff; font-weight:800 }
ol { position:absolute; left:max(10px,1.4cqw); top:max(10px,1.6cqh); margin:0; padding:0; list-style:none; display:grid; gap:4px; font-size:clamp(11px,1.5cqw,16px) }
li { display:flex; align-items:center; gap:6px; padding:3px 10px 3px 7px; border-radius:99px; background:#2f2449b8 }
li b { min-width:1.1em; text-align:center; opacity:.85 }
li i { width:.8em; height:.8em; border-radius:50%; box-shadow:0 0 0 2px #fff }
li.me { background:#fffdf6; color:#33264a; box-shadow:0 0 0 2px #ffcf5a }
.line { position:absolute; right:max(14px,2cqw); top:14%; bottom:22%; width:8px; border-radius:9px; background:repeating-linear-gradient(#fff 0 9px,#33264a 9px 18px) top/100% 18px no-repeat,#ffffff80; box-shadow:0 0 0 3px #2f244966 }
.line span { position:absolute; left:50%; bottom:calc(var(--at)*100%); transform:translate(-50%,50%); width:20px; height:20px; line-height:20px; border-radius:50%; background:var(--paint); color:#33264a; font-size:12px; text-align:center; box-shadow:0 0 0 2px #fff,0 2px 5px #0005; transition:bottom .9s cubic-bezier(.3,.7,.3,1) }
.line .me { width:28px; height:28px; line-height:28px; font-size:15px; z-index:1; box-shadow:0 0 0 3px #ffcf5a,0 3px 7px #0006 }
@container (max-width:520px) {
  li:not(.me) { display:none }
  .line { top:18%; right:16px }
}
</style>
