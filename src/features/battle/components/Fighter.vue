<script setup lang="ts">
import CastHands from './characters/CastHands.vue'
import Dress from './characters/Dress.vue'
import HairPin from './characters/HairPin.vue'
import type { Look } from '../logic/avatars'
defineProps<{ look?:Look; rabbit: boolean; attacking?:boolean; hurt?: boolean }>()
</script>

<template>
  <svg viewBox="0 0 180 190" fill="#fff6db" stroke="#442e48" stroke-width="4"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g class="body">
      <path v-if="!rabbit" fill="#ffad52" d="M60 147Q5 153 18 112Q31 92 37 117Q32 135 58 129Z"/>
      <path class="ribbon" :fill="rabbit ? '#9772fa' : '#ff5047'" d="M78 119Q47 137 5 116L21 134L10 144Q47 151 78 119Z"/>
      <ellipse cx="65" cy="170" rx="15" ry="10"/>
      <ellipse cx="109" cy="170" rx="15" ry="10"/>
      <path :fill="rabbit ? '#6255ad' : '#176772'" d="M58 119L45 158Q85 176 128 157L111 119Z"/>
      <path d="M65 120L100 157M111 120L78 158" stroke="#ffebbe" stroke-width="7"/>
      <path fill="#ffc54e" d="M51 141Q88 150 121 140L123 151Q86 161 49 151Z"/>
      <circle cx="53" cy="139" r="11"/>
      <path :fill="rabbit ? '#9977fd' : '#fc5448'" d="M49 108Q82 120 122 107L117 129Q86 143 52 126Z"/>
      <circle cx="91" cy="132" r="7" fill="#ffd358"/>
      <g class="head">
        <g v-if="rabbit" class="ears">
          <path d="M55 71C-2 2 56 -22 74 60M91 57C92 -19 156 -6 113 69"/>
          <path stroke="#ffaab8" stroke-width="9" d="M58 52L43 24M106 48L117 21"/>
        </g>
        <path v-else fill="#ffb35b" d="M32 79Q21 18 36 26L75 49H98L133 26Q146 24 138 84Z"/>
        <path v-if="!rabbit" stroke="none" fill="#ff8179" d="M41 63L37 39L61 55M111 55L131 38L130 70Z"/>
        <path :fill="rabbit ? '#fff9f3' : '#ffbd68'" d="M30 81C38 31 133 30 142 79Q163 128 87 125Q12 128 30 81Z"/>
        <path v-if="!rabbit" fill="#fff6db" stroke="none" d="M31 87Q64 114 86 78Q106 112 141 87Q154 123 87 123Q22 124 31 87"/>
        <path v-if="!rabbit" stroke="#db753b" stroke-width="6" d="M73 52L76 59M86 50V60M99 52L96 59"/>
        <path v-if="hurt" fill="none" stroke-width="5" d="M55 78L72 86L55 93M124 78L107 86L124 93"/>
        <g v-else class="eyes" fill="#38223b" stroke="none">
          <g v-for="x in [64,115]" :key="x">
            <ellipse :cx="x" cy="85" rx="10" ry="13"/>
            <path :transform="'translate('+x+' 85)'" :fill="rabbit?'#bc8dff':'#ffa14a'"
              d="M-8 1Q0 10 8 1Q7 12 0 11Q-7 11 -8 1"/>
            <circle :cx="x-3" cy="80" r="4.4" fill="white"/>
            <circle :cx="x+5" cy="83" r="1.6" fill="white"/>
            <path :transform="'translate('+x+' 85)'" fill="#fff8cc" d="M2 1L3 5L7 6L3 7L2 11L1 7L-3 6L1 5Z"/>
          </g>
        </g>
        <path stroke="#ff9494" stroke-width="7" d="M43 99H54M124 99H135"/>
        <path fill="none" stroke-width="3" d="M79 100Q84 108 90 100Q95 108 101 100"/>
        <g v-if="rabbit" stroke-width="2">
          <circle v-for="i in 5" :key="i" cx="48" cy="47" r="8" fill="#ff8ba1" :transform="'rotate('+i*72+' 48 57)'"/>
          <circle cx="48" cy="57" r="6" fill="#ffdc77"/>
        </g>
        <HairPin v-if="look" :look="look"/>
      </g>
      <Dress v-if="look" :look="look"/>
      <CastHands v-if="look && look.attack!=='classic'" :attack="look.attack" :active="!!attacking"/>
      <g v-else class="weapon">
        <path stroke-width="10" d="M117 153L156 87"/>
        <path stroke="#faba50" stroke-width="5" d="M117 153L156 87"/>
        <path v-if="rabbit" fill="#ffde76" d="M149 69L160 80L176 76L170 91L178 104L161 102L150 114L147 98L132 91L147 85Z"/>
        <g v-else>
          <path fill="#e5fbff" d="M131 116L171 52Q177 83 144 124Z"/>
          <path stroke="#ffc342" stroke-width="8" d="M125 110L149 125"/>
        </g>
        <circle cx="125" cy="140" r="12"/>
      </g>
    </g>
  </svg>
</template>

<style scoped>
svg { display:block; width:100%; overflow:visible }
g,path { transform-box:fill-box; transform-origin:center }
.body { transform-origin:center bottom; animation:breathe 1.65s ease-in-out infinite alternate }
.eyes { animation:blink 4s infinite }
.ears { transform-origin:bottom; animation:sway 1s ease-in-out infinite alternate }
.ribbon { transform-origin:right; animation:sway .65s ease-in-out infinite alternate }
.weapon { transform-origin:15% 87%; animation:sway 1.5s ease-in-out infinite alternate }
.strike .weapon { animation:slash .34s ease-out }
.hurt .eyes { transform:scaleY(.12); animation:none }
@keyframes breathe { to { transform:translateY(2px) scale(1.015,.965) } }
@keyframes blink { 45%,49% {transform:scaleY(1)} 47% {transform:scaleY(.08)} }
@keyframes sway { to { transform:rotate(-9deg) } }
@keyframes slash { 25% { transform:rotate(-38deg) } 60% { transform:rotate(67deg) } }
@media (prefers-reduced-motion:reduce) { svg * { animation:none!important } }
</style>
