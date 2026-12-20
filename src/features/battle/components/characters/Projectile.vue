<script setup lang="ts">
import type { Attack } from '../../logic/avatars'
defineProps<{ attack: Attack; special:boolean; fast:boolean }>()
</script>

<template>
  <svg viewBox="0 0 200 100" :class="['projectile',attack,{special,fast}]" fill="var(--aura)" stroke="white" stroke-width="2">
    <g v-if="attack==='staff'" class="seal">
      <circle cx="30" cy="48" r="32" fill="none"/>
      <path fill="none" d="M30 16L57 64H3ZM30 80L57 32H3Z"/>
    </g>
    <g class="shot">
      <g v-if="attack==='bubble'">
        <g v-for="i in 4" :key="i" :transform="'translate('+(42-i*18)+' '+(49+Math.sin(i*3.8)*14)+')'">
          <circle :r="21-i*3" fill-opacity=".65"/>
          <circle cx="-4" cy="-5" r="3" fill="white"/>
        </g>
      </g>
      <g v-else-if="attack==='sound'">
        <path v-for="i in 3" :key="i" :transform="'translate('+(i*24-60)+' '+(35+i%2*28)+') rotate(12)'"
          d="M0 1V-21L14 -18V-9L5 -12V7C-5 21 -20 4 0 1Z"/>
        <path d="M24 22Q50 45 24 70M36 17Q67 44 36 77" stroke="var(--aura)" stroke-width="5" fill="none"/>
      </g>
      <g v-else-if="attack==='palm'">
        <path d="M24 28Q67 50 24 72L-85 52L-30 46L-62 34Z"/>
        <ellipse cx="18" cy="50" rx="19" ry="13" fill="white"/>
        <path fill="none" d="M-6 17Q64 43 1 82M-32 28L-84 20M-38 70L-91 79"/>
      </g>
      <g v-else>
        <path d="M12 22L20 41L45 48L20 56L12 77L4 57L-56 47L4 41Z"/>
        <path d="M12 37L17 48L12 59L7 48Z" fill="white"/>
      </g>
    </g>
    <g class="burst">
      <path v-for="n in 8" :key="n" :transform="'rotate('+n*45+' 171 49)'" d="M171 21L166 10L171 0L176 10Z"/>
    </g>
  </svg>
</template>

<style scoped>
.projectile { position:absolute; z-index:2; left:31%; bottom:22%; width:45%; overflow:visible; pointer-events:none; filter:drop-shadow(0 0 4px var(--aura)); --duration:.46s }
.fast { --duration:.28s }
.shot { animation:fly var(--duration) both; transform-origin:18px 48px }
.seal { animation:ring var(--duration) both; transform-origin:30px 48px; stroke:var(--aura) }
.burst { animation:pop var(--duration) both; transform-origin:171px 49px }
.special .burst { scale:1.35 }
@keyframes fly {
  0%,12% { opacity:0; transform:scale(.24) }
  23% { opacity:1; transform:translateX(12px) }
  52% { opacity:1; transform:translateX(151px) }
  67%,100% { opacity:0; transform:translateX(161px) scale(.25) }
}
@keyframes ring { from { transform:scale(.1) } 60%,100% { opacity:0; transform:rotate(100deg) scale(1.15) } }
@keyframes pop { 0%,40% { opacity:0; transform:scale(.1) } 58% { opacity:1 } 100% { opacity:0; transform:scale(1.22) } }
@media(max-width:500px) { .projectile { left:30%; bottom:27%; width:47% } }
@media(prefers-reduced-motion:reduce) { .projectile { display:none } }
</style>
