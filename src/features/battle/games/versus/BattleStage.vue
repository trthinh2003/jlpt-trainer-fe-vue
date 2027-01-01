<script setup lang="ts">
import type { Phase } from '../../shared/battle'
import type { Strike } from './strikes'
import Fighter from '@/features/characters/flat/Fighter.vue'
import Projectile from './Projectile.vue'
import HeroSprite from '@/features/characters/flat/HeroSprite.vue'
import type { Hero, Avatar } from '@/features/characters/avatars'

defineProps<{
  hero: Hero
  look: Avatar['styles'][Hero]
  phase: Phase
  strike: Strike | null
  forward: boolean
  bloom: number
}>()
</script>

<template>
  <div class="stage" aria-hidden="true" :style="{'--lift':-look.jump+'%', '--tilt':look.tilt+'deg', '--aura':look.color}">
    <svg viewBox="0 0 800 320" preserveAspectRatio="xMidYMax slice" class="landscape">
      <circle cx="400" cy="130" r="72" fill="#fff4bc"/>
      <path fill="#b9a1cb" d="M0 184L140 85L248 154L400 65L567 177L700 95L800 177V320H0Z"/>
      <path fill="#fff4e6" d="M335 103L400 65L457 103L426 95L413 107L387 92L375 101Z"/>
      <path fill="#817eaf" d="M0 127Q151 99 320 211Q490 228 800 142V320H0"/>
      <path fill="#54618c" d="M0 140Q248 270 517 207T800 167V320H0"/>
      <g stroke="#a54352" stroke-width="12">
        <path d="M349 119L337 272M451 119L463 272M321 151H479M314 122H486"/>
        <path stroke="#433652" fill="none" d="M302 107Q400 124 498 107"/>
      </g>
      <path fill="#f8d7a5" d="M0 258Q400 243 800 258V320H0"/>
      <path stroke="#dda57e" stroke-width="3" d="M0 280H800M0 308H800M151 253L65 320M649 253L735 320M400 250V320"/>
      <g v-for="side in [0,1]" :key="side" :transform="side ? 'translate(800) scale(-1 1)' : ''">
        <path fill="#543959" d="M0 277Q110 180 68 69L105 64L110 130L195 74L213 83L106 153L65 272Z"/>
        <circle v-for="i in 10" :key="i" :cx="i*27-28" :cy="30+(i*37)%76-i*6" :r="88-i*4" :fill="['#db7295','#ffadc0','#ffced1'][i%3]"/>
      </g>
    </svg>
    <i v-for="i in 12" :key="i" :style="{left:(i*31%96)+'%', animationDelay:-i*.67+'s'}"></i>
    <div v-for="i in [0,1]" :key="i" class="slot" :class="{
      enemy: i, active: strike?.actor === i, fast: strike?.fast,
      victory: !strike && phase === (i ? 'lost' : 'won'),
      defeat: !strike && phase === (i ? 'won' : 'lost'),
      draw: phase === 'timeout',
    }">
      <div class="travel" :class="{ advance: forward && strike?.actor === i && (i || look.attack==='classic') }">
        <span class="shadow"></span>
        <div :key="strike?.serial ?? 0" class="pose"
          :class="[{ strike: strike?.actor === i, 'custom-strike': !i && strike?.actor===0, hurt: strike?.actor === 1-i }, i ? 'by-'+look.attack : '']">
          <HeroSprite v-if="!i" :hero="hero" :look="look" :attacking="strike?.actor===0" :hurt="strike?.actor===1"/>
          <Fighter v-else rabbit :hurt="strike?.actor===0"/>
          <span v-if="strike?.actor===1-i" class="spark">✦</span>
        </div>
        <span v-if="strike?.actor===1-i" :key="'ouch'+strike.serial" class="ouch">(&gt;&lt;)</span>
      </div>
    </div>
    <Projectile v-if="strike?.actor===0 && look.attack!=='classic'" :key="'cast'+strike.serial"
      :attack="look.attack" :special="strike.special" :fast="strike.fast" :serial="strike.serial"/>
    <svg v-if="bloom && look.attack==='classic'" :key="bloom" class="bloom" viewBox="0 0 180 180">
      <g v-for="n in 3" :key="n" :style="{ '--delay': (n-1)*105+'ms' }"
        :transform="'rotate(' + (n*55-110) + ' 90 90)'">
        <path class="trail" d="M5 145Q43 43 172 27Q63 52 5 145" />
        <path v-for="k in 4" :key="k" class="petal"
          :transform="'translate('+(k*32)+' '+(125-k*25)+') rotate('+k*42+')'"
          d="M0 0Q-14 -6 -7 -18L-2 -14L1 -20Q11 -9 0 0"/>
      </g>
    </svg>
  </div>
</template>

<style scoped src="./leap.css"></style>
<style scoped>
.stage { position:relative; background:linear-gradient(#ffb1b8,#ffeab0); height:clamp(182px,39vw,320px); overflow:hidden }
.landscape { position:absolute; inset:0; width:100%; height:100% }
.slot { position:absolute; left:12%; bottom:8%; width:26%; --reach:133% }
.enemy { left:62%; transform:scaleX(-1) }
.shadow { position:absolute; inset:90% 0 0; border-radius:50%; background:#5d31564a }

.slot.active { z-index:1 }
.travel, .pose { position:relative }
.travel { transition:transform .23s ease-out }
.travel.advance { transform:translateX(var(--reach)); transition-duration:.17s }
.fast { --cast-time:.28s }
.fast .travel { transition-duration:.13s }
.fast .advance { transition-duration:.09s }
.pose { transform-origin:50% 95% }
.enemy .strike { animation:leap .46s ease-in-out }
.hurt { animation:hit .27s .16s }
.fast .strike { animation-duration:.28s }
.hurt.by-staff { animation-name:struck }
.hurt.by-palm { animation-name:pushed }
.hurt.by-bubble { animation-name:floated }
.hurt.by-sound { animation-name:shaken }
.fast .hurt { animation-delay:.08s; animation-duration:.19s }
.fast :deep(.arm), .fast :deep(.sword), .fast :deep(.arc), .fast :deep(.weapon) { animation-duration:.24s }
.fast .spark { animation-delay:.06s; animation-duration:.2s }
.spark { position:absolute; top:14%; left:70%; color:#fffaab; font-size:clamp(42px,9vw,90px); text-shadow:0 0 8px #ff6825; animation:burst .33s .12s both }
.ouch { position:absolute; top:-18%; left:4%; padding:3px 6px; border:2px solid #552749; border-radius:50% 50% 50% 12%; color:#8b274b; background:#fff8e6; font:900 clamp(13px,3vw,24px)/1.25 system-ui; box-shadow:0 3px #f98499; animation:pop .34s .13s both }
.enemy .ouch { scale:-1 1 }
.fast .ouch { animation-duration:.21s; animation-delay:.06s }
@keyframes pop { 0% { opacity:0; transform:scale(.2) } 32% { opacity:1; transform:rotate(-8deg) scale(1.16) } 75% { opacity:1 } 100% { opacity:0; transform:translateY(-30%) } }
i { position:absolute; top:-10%; background:#ffeff5; border-radius:85% 0; width:10px; height:7px; animation:fall 6s linear infinite }
@keyframes fall { to { transform:translate(-65px,390px) rotate(470deg) } }

@keyframes leap { 45% { transform:translateY(-8%) rotate(9deg) } }
@keyframes hit {
  18% { filter:brightness(1.12) }
  40% { transform:translate(-9%,-6%) rotate(-7deg); filter:drop-shadow(0 0 4px #ff846a) }
  72% { transform:translateX(2%) rotate(3deg) }
}
/* The opponent is mirrored, so negative X moves away from the hero. */
@keyframes struck { 25% { transform:scale(1.1,.84) } 55% { transform:translate(-7%,-3%) rotate(-10deg) } 80% { transform:rotate(4deg) } }
@keyframes pushed { 35% { transform:translateX(-19%) rotate(-12deg) } 70% { transform:translateX(-12%) rotate(-3deg) } }
@keyframes floated { 40% { transform:translate(-4%,-15%) rotate(9deg) } 72% { transform:translateY(-4%) rotate(-7deg) } 88% { transform:scale(1.07,.91) } }
@keyframes shaken { 15%,55% { transform:translateX(-7%) skewX(5deg) } 35%,75% { transform:translateX(4%) skewX(-5deg) } }
@keyframes burst { from {transform:scale(0)} 45% {opacity:1;transform:scale(1.4)} to {opacity:0;transform:scale(.7)} }

.bloom { position:absolute; left:53%; bottom:6%; width:35%; z-index:2; pointer-events:none }
.trail, .petal { animation:scatter .42s var(--delay) both; transform-box:fill-box; transform-origin:center }
.trail { fill:#fff9da; stroke:var(--aura); stroke-width:2 }
.petal { fill:var(--aura); stroke:#fff5d5 }
.petal:nth-of-type(3n) { fill:#ffd95e }
.petal:nth-of-type(3n+1) { fill:#ff9ccb }
@keyframes scatter {
  from { opacity:0; scale:.3 }
  22% { opacity:1; scale:1 }
  to { opacity:0; translate:12px -22px; scale:1.14 }
}
.victory .pose { animation:cheer 1s both }
.victory .pose::after { content:'✦  ✧'; position:absolute; top:0; left:0; color:#fff5a9; text-shadow:0 1px 4px #c05612; font-size:clamp(22px,4vw,46px); animation:twinkle 1s both }
.defeat .pose { animation:sit .85s both }
.draw .pose { animation:bow .35s ease-in-out }
@keyframes cheer {
  15%,55% { transform:scale(1.06,.9) }
  35% { transform:translateY(-12%) rotate(-9deg) }
  72% { transform:translateY(-6%) rotate(6deg) }
}
@keyframes sit { 35% { transform:rotate(-16deg) } to { transform:rotate(-9deg) scale(.98,.81); filter:saturate(.52) } }
@keyframes bow { 50% { transform:rotate(8deg) } }
@keyframes twinkle { from { opacity:0 } 45% { opacity:1 } to { translate:0 -18px; opacity:0 } }
@media(max-width:500px) {
  .slot { width:33%; left:6%; --reach:96% }
  .enemy { left:61% }
}
@media(max-height:540px) and (orientation:landscape) {
  .stage { position:sticky; top:0; height:100%; max-height:100dvh }
}
@container (aspect-ratio > 2/1) {
  .slot { width:50cqh; left:calc(28% - 25cqh); --reach:calc(44cqw - 50cqh) }
  .enemy { left:calc(72% - 25cqh) }
}
@media (prefers-reduced-motion:reduce) {
  .stage *, .pose::after { animation:none!important; transition:none!important }
  .advance { transform:none }
  .bloom, i, .spark { display:none }
  .hurt { filter:brightness(1.2) }
}
</style>
