<script setup lang="ts">
import { computed, useId } from 'vue'
import type { Look } from '../../logic/avatars'
import Dress from './Dress.vue'
import HairPin from './HairPin.vue'
import DollEyes from './DollEyes.vue'
import Portrait from './Portrait.vue'
import CastHands from './CastHands.vue'
const props = defineProps<{ look:Look; name: 'Noa' | 'Lyra' | 'Sora' | 'Momo' | 'Kohaku'; attacking: boolean; hurt: boolean }>()
const id = useId()
const paint = (part: string) => 'url(#' + id + part + ')'
const palette = computed(() => ({
  Noa: ['#38254a','#8da2ca','#fff9f3','#acfff3','#483166','#ffec83','#ff6031'],
  Lyra: ['#422354','#b64ed0','#ffadc7','#84f7ff','#453186','#a5fffd','#2489f2'],
  Sora: ['#393265','#4241a2','#8279ee','#78edfc','#5042a9','#81fffa','#506de5'],
  Momo: ['#662d52','#c34174','#ff94b0','#ffe5be','#df3d72','#fff19a','#ff4880'],
  Kohaku: ['#582639','#c64426','#ff903c','#ffec91','#c63143','#ffe889','#129d9f'],
})[props.name])
const star = 'M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9'
const moon = 'M6 -13C-16 -11 -12 16 6 12Q13 11 15 3C4 11 -7 -5 6 -13Z'
const heart = 'M0 9C-20 -4 -6 -16 0 -7C6 -16 20 -4 0 9Z'
</script>

<template>
  <svg viewBox="0 0 180 190" aria-hidden="true" :class="[name,{attacking,hurt}]" fill="#ffe2d1"
    :stroke="palette[0]" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient :id="id+'hair'" x2=".18" y2="1">
        <stop :stop-color="palette[2]"/><stop offset=".55" :stop-color="palette[1]"/>
        <stop offset="1" :stop-color="palette[3]"/>
      </linearGradient>
      <linearGradient :id="id+'skin'" x2="0" y2="1">
        <stop stop-color="#ffa7a3"/><stop offset=".52" stop-color="#fff1dc"/><stop offset="1" stop-color="#ffe1d5"/>
      </linearGradient>
      <radialGradient :id="id+'blush'">
        <stop stop-color="#ff7883"/><stop offset="1" stop-color="#ffabb0" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g class="tails">
      <g v-if="name==='Lyra'" :fill="paint('hair')">
        <path d="M68 51C28 -10 -11 42 12 88C30 133 -7 131 1 105Q-10 128 9 143Q-1 151 -11 143C26 175 52 139 44 106L62 110Z"/>
        <path d="M22 38Q-1 48 11 75Q12 49 27 53Q45 58 30 76C57 60 46 33 22 38Z"/>
        <path stroke="white" stroke-width="2.2" fill="none" d="M22 78Q46 136 15 136M18 67L17 60"/>
        <path stroke="none" fill="#fffdeb" d="M25 112L28 120L35 122L28 125L25 133L22 125L16 122L22 120Z"/>
      </g>
      <g v-else-if="name==='Noa'" :fill="paint('hair')">
        <path d="M36 56C-1 82 45 106 14 120Q5 121 8 110C-1 122 3 136 22 135Q17 143 7 141Q36 162 64 131L127 126Q151 152 160 115Q148 131 145 96L142 65Z"/>
        <path stroke="#fff" stroke-width="3" fill="none" d="M30 96Q43 125 18 128M42 119Q40 137 27 140"/>
      </g>
      <g v-else-if="name==='Kohaku'" :fill="paint('hair')">
        <g v-for="a in [-28,9,49]" :key="a" :transform="'rotate('+a+' 65 143)'">
          <path d="M73 147Q3 162 9 90Q21 111 39 110Q63 111 73 147Z"/>
          <path fill="#fff2cf" stroke="none" d="M11 96Q18 105 36 111L32 118L24 114L25 125L15 118Q11 110 11 96"/>
        </g>
      </g>
      <path v-else-if="name==='Sora'" :fill="paint('hair')" d="M32 65Q38 120 4 124Q8 139 28 136L15 149Q59 163 78 130Q122 160 150 139Q138 140 134 127L150 129Q136 111 142 67Z"/>
      <g v-else :fill="paint('hair')">
        <path d="M47 54C6 31 -7 92 21 99C-8 137 43 153 45 119Q24 133 32 109Q58 96 47 54Z"/>
        <path d="M124 54C164 34 177 80 155 101Q171 135 137 135L147 117Q122 110 124 54Z"/>
        <path fill="none" stroke="#fff1d6" stroke-width="4" d="M14 79Q11 68 19 61M153 59L158 66M15 117L16 122"/>
      </g>
    </g>
    <path d="M62 149L57 171L73 174L84 150M96 151L105 174L120 170L115 148" fill="#fff9ed"/>
    <path :fill="palette[4]" d="M56 165L74 169L73 179Q47 184 48 175ZM103 169L120 165Q139 181 123 180H105Z"/>
    <path stroke="#ffdd84" d="M57 171L65 173M114 172L121 170"/>
    <g class="body">
      <path fill="#fff8ed" d="M60 134L43 152Q42 161 57 158Q63 167 77 159Q87 168 98 159Q110 166 120 157Q135 161 132 151L109 132Z"/>
      <path :fill="palette[4]" d="M68 106L65 130L45 151Q83 165 130 150L109 129L107 107Z"/>
      <path :fill="palette[2]" d="M84 128L66 151L82 147L89 154L98 147L114 150L96 127Z"/>
      <path fill="#ffda79" d="M64 125Q88 134 111 125L113 134Q91 141 62 134Z"/>
      <path fill="#fff7e7" d="M67 113Q44 111 36 141L55 150L75 127M106 116Q118 106 136 128L123 147L99 127"/>
      <path :stroke="palette[4]" stroke-width="5" d="M43 136L57 143M119 137L130 126"/>
      <circle cx="47" cy="147" r="7"/>
      <g v-if="look.cut==='original' && name==='Noa'" fill="#583780">
        <path d="M56 111L40 127Q36 146 20 155Q50 172 80 142L105 119Z"/>
        <path fill="none" stroke="#ffcf71" d="M29 155L37 154L42 145L46 154L57 153"/>
      </g>
      <g class="head">
        <Portrait v-if="name==='Noa' || name==='Lyra'" :witch="name==='Noa'" :hurt="hurt" :attacking="attacking"/>
        <template v-else>
        <g v-if="name==='Momo'" class="ears" fill="#fff8ee">
          <path d="M56 45C17 25 28 -24 59 14L71 37ZM81 35Q107 -6 123 5Q137 21 116 35L110 19L99 43Z"/>
          <path stroke="#ff9bae" stroke-width="7" d="M45 12L58 32M95 28L106 14"/>
        </g>
        <g v-if="name==='Kohaku'" :fill="paint('hair')">
          <path d="M30 60Q18 40 29 2Q58 10 70 37M105 33Q119 10 144 5Q155 43 138 61"/>
          <path fill="#fff0ce" d="M36 43L33 13L55 36M116 36L139 17L136 41"/>
        </g>
        <path :fill="paint('hair')" d="M28 85C10 2 142 -8 145 65Q149 96 133 110L135 100Q109 134 44 113L45 105L30 112Q32 105 28 85Z"/>
        <path :fill="paint('skin')" d="M42 64Q32 116 93 119Q150 114 136 61L94 38Z"/>
        <path :fill="paint('hair')" d="M29 70Q33 36 69 32L111 32Q147 42 141 82Q123 74 114 50Q113 65 97 71L99 56Q87 72 68 70L74 56Q56 69 57 115Q36 106 37 80Z"/>
        <path fill="none" :stroke="palette[3]" stroke-width="4" opacity=".9" d="M51 47Q59 39 67 38M74 37L79 36M119 38L127 44M44 81L45 88"/>
        <path fill="none" stroke="#fff" stroke-width="2" d="M54 42L58 40M84 36L86 36"/>
        <path stroke="white" stroke-width="2.4" opacity=".72" fill="none" d="M63 50L70 47M76 45L79 44M107 43L110 45"/>
        <path :stroke="palette[0]" opacity=".35" stroke-width="1.5" fill="none" d="M90 43Q88 58 76 65M107 45Q106 57 99 62M48 60Q39 73 46 90"/>
        <g v-for="x in [64,129]" :key="x" stroke="none">
          <ellipse :cx="x" cy="99" rx="14" ry="8" :fill="paint('blush')"/>
          <path :transform="'translate('+x+' 99)'" stroke="#e77777" stroke-width="1.1" d="M-4 1L-2 -2M0 2L2 -1M4 2L6 -1"/>
        </g>
        <DollEyes :iris="palette[6]" :glow="palette[5]" :hurt="hurt"/>
        <path v-if="hurt" fill="#fa7796" d="M92 107Q97 96 102 107Z"/>
        <path v-else-if="attacking || name==='Momo'" fill="#ff7887" d="M89 101Q96 104 104 101Q98 116 89 101Z"/>
        <path v-else fill="none" stroke-width="2" d="M89 101Q93 107 97 101Q101 107 105 101"/>
        <g v-if="name==='Sora'" fill="#ffe382">
          <path :d="moon" transform="translate(37 51) rotate(-20) scale(1.36)"/>
          <path :d="star" transform="translate(53 38)" stroke-width="1.5"/>
          <path stroke="#feda82" d="M32 66L28 90M40 66L41 79"/>
          <path :d="star" transform="translate(28 90)" stroke-width="1.6"/>
          <path fill="none" stroke="#eed190" d="M59 25Q87 55 125 30"/>
          <path fill="#91ffff" d="M85 41L92 32L98 41L92 52Z"/>
        </g>
        <g v-else-if="name==='Momo'" fill="#ed3975">
          <path d="M36 57Q3 18 13 62Q6 88 36 66Q65 83 57 52Q62 23 36 57Z"/>
          <path :d="heart" fill="#fff2bd" transform="translate(35 60)"/>
          <path stroke="#fff1dc" stroke-width="4" d="M122 51L135 45M125 44L134 53"/>
        </g>
        <g v-else>
          <path stroke="#bb352e" d="M31 61L26 92M42 60L39 83"/>
          <circle cx="26" cy="93" r="5" fill="#ffdc57"/>
          <path v-for="k in 5" :key="k" :transform="'rotate('+k*72+' 39 53)'" fill="#fff9e7" stroke-width="1.6" d="M39 53Q21 41 39 32Q56 42 39 53"/>
          <circle cx="39" cy="53" r="7" fill="#ff5652"/>
          <path stroke="#e75640" d="M57 92L65 96M58 97L63 100M135 94L130 97"/>
        </g>
        </template>
        <HairPin :look="look"/>
      </g>
      <path :fill="palette[2]" d="M88 124Q55 103 63 128Q60 145 88 130Q117 145 112 123Q115 104 88 124Z"/>
      <path :d="name==='Momo'?heart:star" transform="translate(88 126)" fill="#ffed91" stroke-width="1.6"/>
      <Dress :look="look"/>
      <g class="arm">
        <path :fill="palette[4]" d="M111 125Q117 112 136 128L126 144L109 136"/>
        <CastHands v-if="look.attack!=='classic'" :attack="look.attack" :active="attacking"/>
        <g v-else class="weapon">
          <path stroke-width="7" d="M120 150L151 92"/>
          <path stroke="#ffe18e" stroke-width="3" d="M120 150L151 92"/>
          <g transform="translate(153 88)" stroke-width="2">
            <path v-if="name==='Sora'" :d="moon" transform="rotate(-38) scale(1.45)" fill="#ffe47e"/>
            <path v-else-if="name==='Momo'" :d="heart" transform="rotate(19) scale(1.65)" fill="#ff598c"/>
            <g v-else-if="name==='Noa'" transform="rotate(20)">
              <path fill="#ffdc77" d="M0 -29L18 0L0 28L-18 0Z"/>
              <path fill="#50376d" d="M0 -22L12 0L0 20L-12 0Z"/>
              <circle r="10" fill="#ff776d"/>
              <path d="M0 -15L6 0L0 15L-6 0Z" fill="#ffd687" stroke="none"/>
            </g>
            <g v-else-if="name==='Lyra'" transform="rotate(24)">
              <path d="M-9 3H9L5 45H-5Z" fill="#463175"/>
              <rect x="-13" y="-18" width="26" height="30" rx="12" fill="#65e9ef"/>
              <path d="M-12 -5H12M-10 3H10M0 19V26" stroke="#744395"/>
            </g>
            <g v-else transform="translate(-6 16) rotate(25)">
              <path fill="#ff543e" d="M0 22L-24 -8Q0 -31 24 -8Z"/>
              <path stroke="#ffe69c" fill="none" d="M-18 -6Q0 -22 18 -6M-10 -8L0 20L9 -8"/>
            </g>
            <path :d="star" fill="white" stroke="none"/>
          </g>
          <circle cx="128" cy="135" r="8"/>
        </g>
      </g>
    </g>
    <g v-if="attacking && look.attack==='classic'" class="arc" fill="var(--aura)" stroke="white" stroke-width="1.5">
      <path v-for="k in 4" :key="k" :d="name==='Sora'?moon:name==='Momo'?heart:name==='Lyra'?'M-2 3V-12L9 -9L9 -4L2 -6V7C-6 18 -14 3 -2 3Z':star"
        :transform="'translate('+(162+13*(k%2))+' '+(18+k*31)+') rotate('+(k*14-30)+')'"/>
    </g>
  </svg>
</template>

<style scoped>
svg { width:100%; display:block; overflow:visible }
.body { transform-origin:88px 151px; animation:breath 1.65s ease-in-out infinite alternate }
.head { transform-origin:90px 116px; animation:nod 2s ease-in-out infinite alternate }
.tails { transform-origin:69px 126px; animation:wave 1.45s ease-in-out infinite alternate }
.ears { transform-origin:80px 42px; animation:wave .85s ease-in-out infinite alternate }
.Noa .head, .Lyra .head { scale:1.055; transform-origin:92px 118px }
.Noa .tails, .Lyra .tails { animation-duration:1.85s }
.attacking.Noa .tails, .attacking.Lyra .tails { animation:flop var(--cast-time,.46s) }
.attacking .arm:has(.weapon) { transform-origin:108px 129px; animation:cast .43s ease-out }
.attacking .weapon { transform-origin:128px 135px; animation:flick .43s ease-in-out }
.attacking.Momo .ears { animation:flop .36s }
.attacking.Kohaku .tails { animation:flop .39s reverse }
.arc { transform-origin:95px 90px; animation:glitter .43s both; filter:drop-shadow(0 0 5px var(--aura)) }
.arc path:nth-child(2) { fill:#ffe37a }
.arc path:nth-child(3) { fill:#ff9ccb }
.arc path:nth-child(4) { fill:#8fe9ff }
@keyframes glitter { 0%,23% { opacity:0; transform:rotate(-45deg) scale(.6) } 46% { opacity:1 } 100% { opacity:0; transform:rotate(36deg) scale(1.28) } }
@keyframes breath { to { transform:scale(1.01,.98) } }
@keyframes nod { to { transform:rotate(3deg) } }
@keyframes wave { to { transform:rotate(-9deg) } }
@keyframes flop { 35% { transform:rotate(-22deg) } 70% { transform:rotate(10deg) } }
@keyframes cast { 20% { transform:rotate(-23deg) } 50% { transform:rotate(18deg) } }
@keyframes flick { 25% { transform:rotate(-18deg) } 52% { transform:rotate(37deg) } }
@media (prefers-reduced-motion:reduce) { * { animation:none!important } .arc { display:none } }
</style>
