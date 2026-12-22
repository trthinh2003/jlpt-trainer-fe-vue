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
      <clipPath :id="id+'lazy'"><path d="M-20 1L20 -1V20H-20Z"/></clipPath>
      <clipPath :id="id+'wide'"><path d="M-20 -9L20 -11V20H-20Z"/></clipPath>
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
        <!-- Idle judges you with one lazy eye. Attacking goes feral. Hurt is an ugly cry. -->
        <g v-if="hurt">
          <path fill="none" stroke-width="5" d="M49 74L70 83L49 93M133 74L112 83L133 93"/>
          <g class="tears" fill="#a8e6ff" stroke-width="1.8">
            <path d="M53 95Q45 110 49 118Q55 125 60 117Q62 108 53 95ZM129 95Q137 110 133 118Q127 125 122 117Q120 108 129 95Z"/>
          </g>
          <path fill="#c93d66" d="M70 108Q73 97 80 101Q86 95 91 100Q96 95 102 101Q109 97 112 108Q113 120 102 117Q96 121 91 117Q86 121 80 117Q69 120 70 108Z"/>
          <circle class="snot" cx="98" cy="96" r="7" fill="#c9f2ff" fill-opacity=".85" stroke-width="1.8"/>
        </g>
        <g v-else-if="attacking">
          <g transform="translate(57 80)"><circle r="20" fill="#fff"/><circle cx="7" cy="-8" r="4.4" fill="#4d2050" stroke="none"/></g>
          <g transform="translate(122 84)"><circle r="15.5" fill="#fff"/><circle cx="-6" cy="6" r="3.4" fill="#4d2050" stroke="none"/></g>
          <path fill="none" stroke-width="4.4" d="M108 63L134 56"/>
          <path fill="#a92852" d="M62 100Q90 94 119 97Q121 125 92 125Q62 125 62 100Z"/>
          <path fill="#fff" stroke-width="1.6" d="M66 100L71 108L77 98.5M106 97L111 105L116 97"/>
          <g class="tongue">
            <path fill="#ff8ba3" d="M82 113Q92 107 103 112L108 132Q106 143 97 141Q88 139 87 128Z"/>
            <path fill="none" stroke="#d9567b" stroke-width="1.8" d="M94 116L98 132"/>
          </g>
        </g>
        <g v-else>
          <g v-for="(x,i) in [60,122]" :key="x" :transform="'translate('+x+' 84)'">
            <g :clip-path="paint(i?'wide':'lazy')">
              <ellipse rx="16" ry="17" fill="#fff" stroke-width="2.4"/>
              <g class="glance">
                <ellipse cx="4" cy="2" rx="9.5" ry="11.5" :fill="paint('iris')" stroke="none"/>
                <ellipse cx="4" cy="2" rx="4.6" ry="6" fill="#38163f" stroke="none"/>
                <circle cx="1" cy="0" r="2.8" fill="#fff" stroke="none"/>
              </g>
            </g>
            <path v-if="i" fill="none" stroke-width="4.4" d="M-17 -9L17 -11"/>
            <path v-else fill="none" stroke-width="4.8" d="M-18 1L17 -1"/>
          </g>
          <path fill="none" stroke-width="4" d="M108 59Q122 49 137 58"/>
          <path fill="none" stroke="#cf7f9c" stroke-width="1.8" d="M50 104Q58 108 67 104"/>
          <path fill="none" stroke-width="3.4" d="M72 104Q77 113 85 110Q91 107 91 101Q93 110 100 109Q108 108 111 101M107 100Q111 97 115 101"/>
          <path fill="#ff8ba3" stroke-width="2.2" d="M92 108Q98 105 104 106.5L106 119Q102 126 96 121Z"/>
          <path fill="none" stroke="#d9567b" stroke-width="1.5" d="M98.5 109L101 117"/>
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
.glance { animation:glance 4.4s infinite }
.tongue { transform-origin:93px 112px; animation:flap .15s ease-in-out infinite alternate }
.snot { transform-origin:92px 100px; animation:puff .27s ease-out both }
.attacking .feet { animation:scurry .14s linear 3 alternate }
.attacking .fruit { animation:hop .43s ease-out }
.attacking .arm { transform-origin:114px 138px; animation:slap .43s ease-out }
.arc { transform-origin:95px 90px; animation:toss .43s both; filter:drop-shadow(0 0 5px var(--aura)) }
@keyframes squish { to { transform:scale(1.025,.965) } }
@keyframes nod { to { transform:rotate(2.5deg) } }
@keyframes wave { to { transform:rotate(-2.5deg) } }
@keyframes wobble { from { transform:rotate(-4deg) } to { transform:rotate(5deg) } }
@keyframes glance { 0%,52%,100% { transform:none } 58%,84% { transform:translateX(-10px) } }
@keyframes flap { from { transform:rotate(-10deg) } to { transform:rotate(12deg) scaleY(1.12) } }
@keyframes puff { from { transform:scale(.2) } to { transform:scale(1.15) } }
@keyframes scurry { from { transform:translateX(-4px) } to { transform:translateX(4px) } }
@keyframes hop { 40% { transform:translateY(-20px) rotate(24deg) } }
@keyframes slap { 22% { transform:rotate(-34deg) } 52% { transform:rotate(24deg) } }
@keyframes toss { 0%,23% { opacity:0; transform:rotate(-45deg) scale(.6) } 46% { opacity:1 } 100% { opacity:0; transform:rotate(36deg) scale(1.28) } }
@media (prefers-reduced-motion:reduce) { * { animation:none!important } .arc { display:none } }
</style>
