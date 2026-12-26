<script setup lang="ts">
import { useId } from 'vue'
defineProps<{ iris:string; glow:string; hurt:boolean; wink?:boolean }>()
const id = useId()
</script>

<template>
  <g fill="none" stroke="#3a203e" stroke-width="1.7">
    <defs>
      <linearGradient :id="id" x2="0" y2="1">
        <stop stop-color="#211635"/><stop offset=".32" stop-color="#3f255b"/>
        <stop offset=".65" :stop-color="iris"/><stop offset=".92" :stop-color="glow"/>
        <stop offset="1" stop-color="#fff8ec"/>
      </linearGradient>
    </defs>
    <g v-for="(x,i) in [75,118]" :key="x" :transform="'translate('+x+' 85)'">
      <path v-if="hurt" stroke-width="4.6" :transform="i?'scale(-1 1)':undefined" d="M-9 -7L8 1L-9 8"/>
      <path v-else-if="wink && !i" stroke-width="4" d="M-15 -2Q-11 2 -8 0Q0 -6 10 2"/>
      <g v-else class="blink">
        <path stroke="none" fill="#fff9fc" d="M-14 -3Q-13 -16 0 -15Q15 -15 14 1Q14 15 1 15Q-14 15 -14 -3"/>
        <ellipse cx="1" cy="-.2" rx="11.6" ry="14.6" :fill="'url(#'+id+')'"/>
        <g stroke="none">
          <ellipse cx="1.4" cy="-2" rx="6.7" ry="10" fill="#291732"/>
          <path d="M-8 5Q0 14 10 5Q6 14 -1 12Q-7 11 -8 5" :fill="glow"/>
          <path d="M-10 -4Q-1 -12 12 -4L11 -9Q0 -17 -10 -10Z" fill="#e2b8ff" opacity=".3"/>
          <circle cx="-4" cy="-6" r="4.7" fill="white"/>
          <circle cx="-7.6" cy=".3" r="1.5" fill="white"/>
          <circle cx="8" cy="-4" r="1.9" fill="#fff6f1"/>
          <path d="M5 0Q5 5 10 5Q5 6 5 11Q4 6 0 5Q4 5 5 0" fill="#fff"/>
          <path d="M-4 6L-3 9L0 10L-3 11L-4 13L-5 11L-7 10L-5 9Z" fill="#fff6cd"/>
        </g>
        <g :transform="i?'scale(-1 1)':undefined">
          <path stroke-width="1" fill="#371936" d="M-13 0Q-13 -6 -14 -8L-19 -13Q-14 -11 -12 -12L-14 -17L-8 -15Q7 -22 14 -5Q2 -18 -8 -10Q-11 -8 -13 0Z"/>
          <path stroke="#673044" d="M-12 8L-9 11"/>
        </g>
      </g>
    </g>
  </g>
</template>

<style scoped>
.blink { transform-origin:0 0; animation:blink 4.6s infinite }
@keyframes blink { 44%,49% { transform:scaleY(1) } 46% { transform:scaleY(.06) } }
@media(prefers-reduced-motion:reduce) { .blink { animation:none } }
</style>
