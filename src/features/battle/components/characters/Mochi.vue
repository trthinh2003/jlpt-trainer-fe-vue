<script setup lang="ts">
import { useId } from 'vue'
import type { Look } from '../../logic/avatars'
import CastHands from './CastHands.vue'
import Dress from './Dress.vue'
import HairPin from './HairPin.vue'

defineProps<{ look:Look; attacking:boolean; hurt:boolean }>()
const id = useId()
const paint = (part:string) => 'url(#' + id + part + ')'
</script>

<template>
  <svg viewBox="0 0 180 190" aria-hidden="true" :class="{attacking,hurt}" fill="#fffdfb"
    stroke="#6b3a55" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient :id="id+'hair'" x2=".15" y2="1">
        <stop stop-color="#ffd3e2"/><stop offset=".55" stop-color="#ff9fc3"/><stop offset="1" stop-color="#f27fb0"/>
      </linearGradient>
      <radialGradient :id="id+'dough'" cx=".58" cy=".35" r=".75">
        <stop stop-color="#fff"/><stop offset=".68" stop-color="#fff8f6"/><stop offset="1" stop-color="#f3d8e2"/>
      </radialGradient>
      <radialGradient :id="id+'fruit'" cx=".38" cy=".32" r=".8">
        <stop stop-color="#ffd36b"/><stop offset=".6" stop-color="#ffa033"/><stop offset="1" stop-color="#ee7a1c"/>
      </radialGradient>
      <linearGradient :id="id+'iris'" x2="0" y2="1">
        <stop stop-color="#5b2a63"/><stop offset=".55" stop-color="#b9549c"/><stop offset="1" stop-color="#ffb7d5"/>
      </linearGradient>
      <clipPath :id="id+'lid'"><path d="M-20 -6H20V20H-20Z"/></clipPath>
    </defs>
    <g class="tail">
      <path :fill="paint('hair')" d="M46 62C10 74 6 120 14 158Q18 170 28 162Q30 174 42 166L58 120M128 62C158 74 164 116 158 152Q155 166 145 159Q142 168 133 162L118 120"/>
      <path fill="none" stroke="#fff" stroke-width="2.4" opacity=".75" d="M24 104Q20 130 26 150M150 104Q153 128 148 146"/>
    </g>
    <g class="feet" :fill="paint('dough')">
      <path d="M62 160Q60 180 70 181Q82 182 81 162ZM100 162Q98 182 110 181Q120 180 118 160Z" fill="#f6dfe7"/>
      <path d="M40 154Q36 180 49 181Q63 182 62 160ZM116 160Q114 182 128 181Q142 180 137 154Z"/>
      <path fill="none" stroke-width="1.8" d="M46 180V175M53 181V176M125 181V176M132 180V175"/>
    </g>
    <g class="body">
      <path :fill="paint('dough')" d="M58 112C36 120 28 146 38 162Q88 176 140 162C150 146 142 120 120 112Z"/>
      <Dress :look="look"/>
      <g v-if="look.cut==='original'">
        <path fill="#ff8db6" d="M56 116Q88 130 122 116L124 124Q88 139 54 124Z"/>
        <circle cx="89" cy="134" r="8.5" :fill="paint('fruit')"/>
        <path fill="none" stroke-width="1.8" d="M84 135H94M89 135V140"/>
      </g>
      <g class="head">
        <path :fill="paint('hair')" d="M26 80C20 14 62 6 91 6C122 6 160 16 153 80Q152 104 138 112H42Q28 104 26 80Z"/>
        <path :fill="paint('dough')" d="M36 78Q36 28 90 28Q144 28 144 78C150 104 128 121 90 121C52 121 30 104 36 78Z"/>
        <g v-for="x in [52,130]" :key="x" stroke="none" fill="#ff9db4" opacity=".62">
          <ellipse :cx="x" cy="106" rx="9" ry="5"/>
        </g>
        <!-- Idle is a blank stare with a smug mouth. Attacking bulges the eyes and opens a huge grin. -->
        <g v-for="(x,i) in [61,121]" :key="x" :transform="'translate('+x+' 84)'">
          <path v-if="hurt" :transform="i?'scale(-1 1)':undefined" fill="none" stroke-width="5" d="M-11 -9L9 0L-11 9"/>
          <g v-else-if="attacking">
            <circle r="16" fill="#fff"/>
            <circle :cx="i?-3:4" :cy="i?3:-3" r="5" fill="#4d2050" stroke="none"/>
          </g>
          <g v-else class="blink">
            <g :clip-path="paint('lid')">
              <ellipse rx="15" ry="17" fill="#fff" stroke-width="2.4"/>
              <ellipse :cx="i?-2:2" cy="1" rx="11.5" ry="14" :fill="paint('iris')" stroke="none"/>
              <ellipse :cx="i?-2:2" cy="1" rx="6" ry="8" fill="#38163f" stroke="none"/>
              <circle :cx="i?-6:-2" cy="-1" r="3.4" fill="#fff" stroke="none"/>
            </g>
            <path fill="none" stroke-width="4.4" d="M-17 -6H17"/>
          </g>
        </g>
        <g v-if="hurt">
          <path fill="#ff8ba3" d="M76 112Q82 100 91 105Q100 100 106 112Q98 108 91 111Q84 108 76 112Z"/>
          <path fill="#a8e6ff" stroke-width="1.8" d="M52 95Q42 110 51 114Q60 112 52 95ZM129 95Q120 112 129 114Q138 110 129 95Z"/>
        </g>
        <g v-else-if="attacking">
          <path fill="#c93d66" d="M70 98Q91 92 112 98Q113 121 91 121Q69 121 70 98Z"/>
          <path fill="#ff9db4" stroke="none" d="M78 113Q91 104 104 113Q99 119.5 91 119.5Q83 119.5 78 113Z"/>
          <path fill="#fff" stroke-width="1.6" d="M74 98L78 104L83 97M99 97L104 104L108 98"/>
        </g>
        <g v-else>
          <path fill="none" stroke-width="3.2" d="M73 101Q76 112 84 110Q91 108 91 101Q91 108 98 110Q106 112 109 101"/>
          <path fill="#ff8ba3" stroke-width="2" d="M86 109.5Q91 105.5 96 109.5L95 116Q91 120 87 116Z"/>
        </g>
        <path :fill="paint('hair')" d="M26 82C18 16 60 6 91 6C122 6 162 18 153 82Q150 62 137 50L134 58Q118 54 107 38L103 51Q92 48 86 32Q80 48 66 53L68 42Q50 50 43 66L39 58Q29 68 26 82Z"/>
        <path fill="none" stroke="#fff" stroke-width="3.4" opacity=".8" d="M47 35Q62 19 82 16M95 15Q104 15 111 18"/>
        <g class="locks" :fill="paint('hair')">
          <path d="M36 54C8 58 -2 96 8 126Q14 142 26 130Q38 108 37 78Z"/>
          <path d="M144 54C172 58 182 96 172 126Q166 142 154 130Q142 108 143 78Z"/>
          <path fill="none" stroke="#fff" stroke-width="2.2" opacity=".7" d="M17 82Q11 98 15 114M163 82Q169 98 165 114"/>
        </g>
        <g class="fruit">
          <ellipse cx="92" cy="2" rx="19" ry="16" :fill="paint('fruit')"/>
          <path fill="#7fcf6d" d="M93 -13Q106 -28 118 -17Q108 -6 93 -13Z"/>
          <path fill="none" d="M92 -12V-18"/>
          <path stroke="none" fill="#fff4cf" opacity=".85" d="M79 -1Q80 -9 88 -10Q83 -6 82 1Z"/>
        </g>
        <HairPin :look="look"/>
      </g>
      <g class="arm">
        <CastHands v-if="look.attack!=='classic'" :attack="look.attack" :active="attacking"/>
        <path v-else :fill="paint('dough')" d="M117 128Q134 122 140 134Q142 148 126 149Q111 148 113 136Q114 130 117 128Z"/>
      </g>
    </g>
    <g v-if="attacking && look.attack==='classic'" class="arc" stroke="#fff" stroke-width="1.6">
      <g v-for="k in 4" :key="k" :transform="'translate('+(160+13*(k%2))+' '+(20+k*31)+') rotate('+(k*34-60)+')'">
        <path fill="#ff9a2e" d="M-13 -4A13 13 0 0 0 13 -4Z"/>
        <path fill="none" stroke="#ffe7a8" d="M0 -3V6M-2 -3L-7 3M2 -3L7 3"/>
      </g>
    </g>
  </svg>
</template>

<style scoped>
svg { width:100%; display:block; overflow:visible }
.body { transform-origin:90px 172px; animation:squish 1.3s ease-in-out infinite alternate }
.head { transform-origin:90px 116px; animation:nod 2.1s ease-in-out infinite alternate }
.tail { transform-origin:90px 70px; animation:wave 1.8s ease-in-out infinite alternate }
.locks { transform-origin:90px 60px; animation:wave 2.1s ease-in-out infinite alternate-reverse }
.fruit { transform-origin:92px 16px; animation:wobble 1.05s ease-in-out infinite alternate }
.blink { animation:blink 5.2s infinite }
.attacking .feet { animation:scurry .14s linear 3 alternate }
.attacking .fruit { animation:hop .43s ease-out }
.attacking .arm { transform-origin:114px 138px; animation:slap .43s ease-out }
.arc { transform-origin:95px 90px; animation:toss .43s both; filter:drop-shadow(0 0 5px var(--aura)) }
@keyframes squish { to { transform:scale(1.025,.965) } }
@keyframes nod { to { transform:rotate(2.5deg) } }
@keyframes wave { to { transform:rotate(-2.5deg) } }
@keyframes wobble { from { transform:rotate(-4deg) } to { transform:rotate(5deg) } }
@keyframes blink { 46%,52% { transform:scaleY(1) } 49% { transform:scaleY(.06) } }
@keyframes scurry { from { transform:translateX(-4px) } to { transform:translateX(4px) } }
@keyframes hop { 40% { transform:translateY(-20px) rotate(24deg) } }
@keyframes slap { 22% { transform:rotate(-34deg) } 52% { transform:rotate(24deg) } }
@keyframes toss { 0%,23% { opacity:0; transform:rotate(-45deg) scale(.6) } 46% { opacity:1 } 100% { opacity:0; transform:rotate(36deg) scale(1.28) } }
@media (prefers-reduced-motion:reduce) { * { animation:none!important } .arc { display:none } }
</style>
