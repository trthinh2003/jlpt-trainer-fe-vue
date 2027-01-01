<script setup lang="ts">
import { computed, useId } from 'vue'
import type { Attack } from '@/features/characters/avatars'
const props = defineProps<{ attack:Attack; special:boolean; fast:boolean; serial:number }>()
const id = useId()
const accents = ['#ff86bd','#6fe3ff','#ffd95e','#b397ff','#7ceab4']
// The aura stays the main color. Accents rotate and the path changes with every hit.
const tone = (n:number) => n ? accents[(n + props.serial) % accents.length] : 'var(--aura)'
const path = computed(() => ['high','flat','low'][props.serial % 3])
const star = 'M0 -10Q1 -2 9 0Q1 2 0 10Q-1 2 -9 0Q-1 -2 0 -10'
const note = 'M0 4V-15L11 -12V-4L4 -6V8C-3 17 -14 7 0 4Z'
const bubbles = [
  { r:15, rise:-34, wait:0 }, { r:9, rise:24, wait:.05 }, { r:12, rise:-12, wait:.09 },
  { r:7, rise:-46, wait:.12 }, { r:10, rise:12, wait:.15 }, { r:6, rise:32, wait:.18 },
]
</script>

<template>
  <svg viewBox="0 0 200 100" :class="['projectile',attack,path,{special,fast}]" stroke="white" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient :id="id+'tail'">
        <stop stop-color="white" stop-opacity="0"/><stop offset=".45" :stop-color="tone(1)"/>
        <stop offset="1" stop-color="var(--aura)"/>
      </linearGradient>
      <radialGradient v-for="n in 3" :id="id+'film'+n" :key="n" cx=".36" cy=".32" r=".78">
        <stop stop-color="white" stop-opacity=".9"/><stop offset=".45" :stop-color="tone(n)" stop-opacity=".45"/>
        <stop offset=".8" :stop-color="tone(n-1)" stop-opacity=".75"/><stop offset="1" :stop-color="tone(n+1)"/>
      </radialGradient>
    </defs>

    <g v-if="attack==='staff'">
      <g class="seal" transform="translate(28 46)">
        <g class="turn" fill="none">
          <circle r="31" stroke="var(--aura)" stroke-width="3"/><circle r="24" :stroke="tone(1)"/>
          <path :stroke="tone(2)" d="M0 -30L26 15H-26ZM0 30L-26 -15H26Z"/>
          <path v-for="n in 6" :key="n" :transform="'rotate('+n*60+') translate(0 -31) scale(.5)'" :fill="tone(n)" stroke="none" :d="star"/>
        </g>
      </g>
      <g v-for="n in (special?3:1)" :key="n" :transform="'translate(26 '+(46-(n-1)*17)+')'" :style="{'--wait':(n-1)*.05}">
        <g class="fly"><g class="lift"><g class="shape aim">
          <path stroke="none" :fill="'url(#'+id+'tail)'" d="M6 -10Q-30 -13 -78 -3Q-46 0 -70 9Q-28 13 6 10Z"/>
          <path stroke="none" fill="white" opacity=".75" d="M4 -4Q-24 -4 -46 0Q-24 4 4 4Z"/>
          <g class="spin"><path :fill="tone(n-1)" :d="star" transform="scale(2.1)"/><path fill="white" stroke="none" :d="star"/></g>
        </g></g></g>
      </g>
      <g v-for="n in 3" :key="'dust'+n" :transform="'translate('+(24-n*4)+' '+(40+n%3*9)+')'" :style="{'--wait':.04+n*.035}">
        <g class="fly"><g class="lift"><path class="shape" :fill="tone(n)" stroke-width="1" :d="star" :transform="'scale('+(.9-n*.12)+')'"/></g></g>
      </g>
    </g>

    <g v-else-if="attack==='palm'">
      <g v-for="n in 5" :key="n" :transform="'translate(24 50) rotate('+n*72+')'">
        <path class="gather" stroke="none" :fill="tone(n%4)" d="M16 0Q26 -4 40 0Q26 4 16 0Z"/>
      </g>
      <g transform="translate(26 50)">
        <g class="fly"><g class="lift"><g class="shape swell">
          <path stroke="none" :fill="'url(#'+id+'tail)'" d="M12 -25Q-22 -25 -66 -13L-38 -8L-84 0L-38 8L-66 13Q-22 25 12 25Z"/>
          <path fill="var(--aura)" d="M8 -27Q38 -18 38 0Q38 18 8 27Q22 0 8 -27Z"/>
          <path stroke="none" :fill="tone(2)" d="M4 -19Q26 -12 26 0Q26 12 4 19Q14 0 4 -19Z"/>
          <ellipse cx="10" rx="11" ry="12" fill="white" stroke="none"/>
          <path fill="none" stroke-width="3" :stroke="tone(1)" d="M-52 -16Q-34 20 -14 0T26 -20"/>
          <path fill="none" stroke-width="3" :stroke="tone(3)" d="M-52 16Q-34 -20 -14 0T26 20"/>
        </g></g></g>
      </g>
    </g>

    <g v-else-if="attack==='bubble'">
      <g v-for="(b,n) in bubbles" :key="n" transform="translate(30 48)" :style="{'--wait':b.wait,'--rise':b.rise+'px','--end':b.rise*.35+'px'}">
        <g class="fly"><g class="lift"><g class="shape wobble">
          <circle :r="b.r*(special?1.3:1)" :fill="'url(#'+id+'film'+(n%3+1)+')'"/>
          <path fill="none" stroke-width="2.2" :transform="'scale('+b.r/15+')'" d="M-9 -4Q-7 -10 0 -10"/>
          <circle :cx="b.r*.4" :cy="b.r*.45" :r="b.r*.13" fill="white" stroke="none"/>
        </g></g></g>
      </g>
    </g>

    <g v-else>
      <g fill="none" stroke-width="2.6">
        <path v-for="n in 3" :key="n" class="stave" pathLength="100" :stroke="tone(n-1)"
          :transform="'translate(0 '+(n*11-22)+')'" d="M22 50Q46 22 72 50T122 50T170 50"/>
      </g>
      <g v-for="n in (special?6:4)" :key="n" :transform="'translate('+(30-n*3)+' '+(34+n%3*13)+')'"
        :style="{'--wait':(n-1)*.045,'--rise':(n%2?-26:20)+'px'}">
        <g class="fly"><g class="lift"><g class="shape swing">
          <path :fill="tone(n-1)" :d="note" :transform="'scale('+(1.25-n%3*.16)+')'"/>
          <path v-if="n%2" :fill="tone(n-1)" :d="note" transform="translate(13 3) scale(1.05)"/>
        </g></g></g>
      </g>
    </g>

    <g transform="translate(171 49)">
      <circle v-for="n in (attack==='palm'||attack==='sound'?2:1)" :key="n" class="ripple" fill="none" :stroke="tone(n-1)"
        stroke-width="3.5" r="25" :style="{'--late':(n-1)*.07}"/>
      <g v-for="n in (special?10:6)" :key="'bit'+n" :transform="'rotate('+n*(special?36:60)+')'">
        <g class="bit" :style="{'--far':(20+n%3*9)+'px','--late':n%3*.03}">
          <circle v-if="attack==='bubble'" :r="3+n%3*1.6" :fill="tone(n%4)"/>
          <path v-else-if="attack==='sound'" :d="note" :fill="tone(n%4)" stroke-width="1" :transform="'rotate('+n*(special?-36:-60)+') scale(.6)'"/>
          <path v-else-if="attack==='palm'" :fill="tone(n%4)" stroke="none" d="M-10 0Q2 -4 14 0Q2 4 -10 0Z"/>
          <path v-else :d="star" :fill="tone(n%4)" stroke-width="1.2" :transform="'scale('+(.65+n%3*.25)+')'"/>
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.projectile { position:absolute; z-index:2; left:31%; bottom:22%; width:45%; overflow:visible; pointer-events:none; --duration:.46s; --wait:0; --late:0; --rise:0px; --end:0px }
.fast { --duration:.28s }
/* Contact stays near the middle of the strike, when the opponent flinches. */
.fly, .lift, .shape { animation-duration:calc(var(--duration)*.4); animation-delay:calc(var(--duration)*(.1 + var(--wait))); animation-fill-mode:both }
.fly { animation-name:fly; animation-timing-function:cubic-bezier(.35,.1,.75,.75) }
.lift { animation-name:arc }
.shape { animation-name:show }
.high { --rise:-40px; --tilt-in:-32deg; --tilt-out:34deg }
.flat { --rise:-9px; --tilt-in:-8deg; --tilt-out:8deg }
.low { --rise:22px; --tilt-in:20deg; --tilt-out:-22deg }
.palm { --rise:0px }
.aim { animation-name:show,aim }
.spin { animation:turn calc(var(--duration)*.5) linear infinite }
.swell { animation-name:show,swell; animation-timing-function:ease-in }
.wobble { animation-name:show,wobble }
.swing { animation-name:show,swing }
.seal { animation:none }
.turn { animation:seal var(--duration) ease-out both }
.gather { animation:gather calc(var(--duration)*.24) ease-in both }
.stave { stroke-dasharray:46 100; animation:stave calc(var(--duration)*.62) ease-in both }
.ripple { animation:ripple calc(var(--duration)*.42) calc(var(--duration)*(.46 + var(--late))) ease-out both }
.bit { animation:bit calc(var(--duration)*.46) calc(var(--duration)*(.47 + var(--late))) cubic-bezier(.1,.7,.4,1) both }
.special .ripple { stroke-width:6 }
@keyframes fly { to { transform:translateX(145px) } }
@keyframes arc {
  0% { transform:translateY(0); animation-timing-function:ease-out }
  50% { transform:translateY(var(--rise)); animation-timing-function:ease-in }
  100% { transform:translateY(var(--end)) }
}
@keyframes show { 0% { opacity:0 } 14%,92% { opacity:1 } 100% { opacity:0 } }
@keyframes aim { from { transform:rotate(var(--tilt-in)) scale(.5) } 40% { transform:scale(1) } to { transform:rotate(var(--tilt-out)) } }
@keyframes turn { to { transform:rotate(360deg) } }
@keyframes swell { from { transform:scale(.3,.55) } 60% { transform:scale(1.1,.92) } to { transform:scale(1.25,1.12) } }
@keyframes wobble { from { transform:scale(.25) } 30% { transform:scale(1.14,.88) } 60% { transform:scale(.9,1.12) } to { transform:scale(1.12) } }
@keyframes swing { from { transform:rotate(-24deg) scale(.4) } 45% { transform:rotate(20deg) scale(1.1) } to { transform:rotate(-14deg) } }
@keyframes seal { from { opacity:0; transform:rotate(-70deg) scale(.2) } 26% { opacity:1; transform:scale(1.05) } 70%,100% { opacity:0; transform:rotate(80deg) scale(1.25) } }
@keyframes gather { from { opacity:0; transform:translateX(24px) } 40% { opacity:1 } to { opacity:0; transform:translateX(-16px) scaleX(.2) } }
@keyframes stave { from { stroke-dashoffset:46; opacity:.9 } 75% { opacity:.9 } to { stroke-dashoffset:-100; opacity:0 } }
@keyframes ripple { from { opacity:0; transform:scale(.15) } 25% { opacity:1 } to { opacity:0; transform:scale(1.5) } }
@keyframes bit { from { opacity:0; transform:scale(.3) } 20% { opacity:1 } 65% { opacity:1 } to { opacity:0; transform:translateX(var(--far)) scale(.7) } }
@media(max-width:500px) { .projectile { left:30%; bottom:27%; width:47% } }
@media(prefers-reduced-motion:reduce) { .projectile { display:none } }
</style>
