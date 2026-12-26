<script setup lang="ts">
import { computed, useId } from 'vue'
import { fabrics, type Boy, type Look } from '../../logic/avatars'
import CastHands from './CastHands.vue'
import DollEyes from './DollEyes.vue'
import HairPin from './HairPin.vue'

const props = defineProps<{ look: Look; name: Boy; attacking: boolean; hurt: boolean }>()
const id = useId()
const paint = (part: string) => 'url(#' + id + part + ')'
const palette = computed(() => ({
  Ryu: { ink: '#4a1f24', hair: ['#e23a3c', '#ff5f35', '#ffc64a'], skin: '#ffdcc2', jacket: '#a32a3a', trim: '#ffb52e', shirt: '#2b2430', trousers: '#fff1de', boots: '#3b2830', iris: '#ee8a18', glow: '#ffe98a' },
  Kuro: { ink: '#171829', hair: ['#3a3d5c', '#24253a', '#5f86d6'], skin: '#ffe8dc', jacket: '#2c2f49', trim: '#6fe6ff', shirt: '#1b1c2b', trousers: '#2c2e46', boots: '#1d1e30', iris: '#5a6fc4', glow: '#c6ecff' },
  Hayate: { ink: '#4a3320', hair: ['#ffe37a', '#ffc62e', '#fff3b4'], skin: '#ffe0c8', jacket: '#3a3d74', trim: '#ff8a2b', shirt: '#3a3d74', trousers: '#34365f', boots: '#2a2b4d', iris: '#2f8fe8', glow: '#b8f7ff' },
  Shion: { ink: '#2a1826', hair: ['#443049', '#2a1c31', '#b3203f'], skin: '#fff0ea', jacket: '#fffaf6', trim: '#c4213f', shirt: '#c4213f', trousers: '#fbf3ee', boots: '#2a2130', iris: '#d42b49', glow: '#ffc2a8' },
})[props.name])
const cloth = computed(() => props.look.cut === 'original' ? palette.value.jacket : fabrics[props.look.fabric][1])
const bright = computed(() => props.look.cut === 'original' ? palette.value.trim : fabrics[props.look.fabric][2])
const closed = computed(() => props.look.cut === 'sailor' || props.name === 'Hayate' && props.look.cut !== 'lace')
const long = computed(() => props.name === 'Kuro' && (props.look.cut === 'original' || props.look.cut === 'cape'))
const spark = computed(() => ({
  Ryu: 'M0 11Q-10 6 -6 -3Q-4 1 -2 -1Q-4 -9 3 -14Q2 -5 7 -1Q9 7 0 11Z',
  Kuro: 'M0 -11L7 6L-8 3Z',
  Hayate: 'M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z',
  Shion: 'M0 10Q-10 2 -5 -7L0 -4L5 -7Q10 2 0 10Z',
})[props.name])
</script>

<template>
  <svg viewBox="0 0 180 190" aria-hidden="true" :class="[name,{attacking,hurt}]" :fill="palette.skin"
    :stroke="palette.ink" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient :id="id+'hair'" x2=".16" y2="1">
        <stop :stop-color="palette.hair[0]"/><stop offset=".58" :stop-color="palette.hair[1]"/><stop offset="1" :stop-color="palette.hair[2]"/>
      </linearGradient>
      <linearGradient :id="id+'skin'" x2="0" y2="1">
        <stop stop-color="#f0a79c"/><stop offset=".42" :stop-color="palette.skin"/>
      </linearGradient>
    </defs>

    <g class="tails">
      <g v-if="name==='Ryu'">
        <path fill="#ff5a3a" d="M74 144Q50 172 24 160Q6 150 12 130Q22 146 38 142Q56 138 66 128Z"/>
        <path fill="#ffc64a" d="M12 132Q-6 122 6 104Q10 114 16 108Q28 122 12 132Z"/>
      </g>
      <path v-else-if="name==='Shion'" :fill="paint('hair')" d="M42 98Q8 116 22 146Q30 162 18 172Q46 168 46 140Q44 124 60 112Z"/>
      <path v-else-if="name==='Kuro'" stroke-width="7" d="M44 168L118 104"/>
      <g v-if="look.cut==='cape'" :fill="cloth">
        <path d="M66 110Q42 122 30 172Q88 184 146 172Q134 122 110 110Z"/>
        <path :stroke="bright" stroke-width="4" fill="none" d="M33 168Q88 179 143 168"/>
      </g>
      <g v-else-if="name==='Shion' && look.cut==='original'">
        <path fill="#2c2333" d="M64 108Q38 116 26 174L52 178L78 126ZM112 108Q138 116 150 174L124 178L98 126Z"/>
        <path fill="#c4213f" stroke-width="1.6" d="M60 120L40 175L52 178L76 130ZM116 120L136 175L124 178L100 130Z"/>
      </g>
      <g v-if="(name==='Hayate' || name==='Ryu') && look.cut!=='lace' && look.cut!=='sailor'" :fill="name==='Ryu' ? '#ffb23c' : '#ff7a2a'">
        <path d="M66 112Q36 108 14 128L10 146Q34 132 66 126Z"/>
        <path d="M64 118Q42 126 32 152L46 160Q52 138 72 128Z"/>
      </g>
    </g>

    <path :fill="look.cut==='original' || look.cut==='cape' ? palette.trousers : look.cut==='sailor' ? cloth : '#26212f'" d="M64 138L57 168L77 172L88 150L99 172L119 168L112 138Z"/>
    <path :fill="palette.boots" d="M55 163L76 167L74 179Q47 184 48 175ZM100 167L121 163Q138 181 123 180H103Z"/>
    <path :stroke="palette.trim" fill="none" d="M55 168L75 171M101 171L121 168"/>

    <g class="body">
      <path :fill="look.cut==='lace' ? cloth : palette.shirt" d="M66 106L62 147Q88 156 114 147L110 106Z"/>
      <g v-if="!closed">
        <path fill="#26212f" d="M63 141Q88 149 113 141L114 149Q88 157 62 149Z"/>
        <rect x="82" y="143" width="12" height="9" rx="2" fill="#ffcf55" stroke-width="1.6"/>
      </g>
      <path v-if="look.cut==='original' && name==='Kuro'" stroke="#8f96b8" stroke-width="4" fill="none" d="M74 116L102 142M102 116L74 142"/>
      <g v-if="closed" :fill="cloth">
        <path d="M66 106Q56 110 56 122L58 152Q88 160 118 152L120 122Q120 110 110 106Z"/>
        <path :stroke="name==='Hayate' && look.cut!=='sailor' ? '#ffe0a8' : '#ffcf55'" stroke-width="4" :stroke-dasharray="look.cut==='sailor' ? '.1 9' : undefined" d="M88 124V150"/>
        <path :stroke="bright" stroke-width="5" fill="none" d="M59 149Q88 157 117 149"/>
      </g>
      <g v-else :fill="cloth">
        <path v-if="long" d="M68 106Q54 110 54 124L42 172L70 176L82 120ZM108 106Q122 110 122 124L134 172L106 176L94 120Z"/>
        <path v-else d="M68 106Q56 110 56 122L56 155L77 157L82 120ZM108 106Q120 110 120 122L120 155L99 157L94 120Z"/>
        <path :stroke="bright" stroke-width="3.4" fill="none" :d="long ? 'M82 120L70 174L43 170M94 120L106 174L133 170' : 'M82 120L77 156L57 153M94 120L99 156L119 153'"/>
        <g v-if="look.cut==='lace' || name==='Shion'">
          <path fill="#fffaf2" stroke-width="1.6" d="M78 110L88 134L98 110Z"/>
          <path :fill="look.cut==='lace' ? bright : '#2c2333'" stroke-width="1.6" d="M84 114H92L90 120L94 138L88 145L82 138L86 120Z"/>
        </g>
      </g>
      <g v-if="closed">
        <path fill="#26212f" d="M63 141Q88 149 113 141L114 149Q88 157 62 149Z"/>
        <rect x="82" y="143" width="12" height="9" rx="2" fill="#ffcf55" stroke-width="1.6"/>
      </g>
      <g v-if="look.print!=='plain' && look.cut!=='original'" fill="#fff9df" stroke-width=".8">
        <g v-for="(x,i) in [62,71,105,114]" :key="x" :transform="'translate('+x+' '+(closed ? 136 : 148-i%2*8)+') scale(.8)'">
          <path v-if="look.print==='stars'" d="M0 -6L2 -2L6 0L2 2L0 6L-2 2L-6 0L-2 -2Z"/>
          <path v-else-if="look.print==='hearts'" d="M0 5C-12 -3 -3 -7 0 -3C3 -7 12 -3 0 5Z"/>
          <circle v-else r="3"/>
        </g>
      </g>
      <path :fill="name==='Ryu' && (look.cut==='original' || look.cut==='cape') ? palette.skin : cloth" d="M66 108Q44 112 38 138L53 147L72 128Z"/>
      <path :stroke="name==='Ryu' || name==='Hayate' ? '#fff3e2' : bright" stroke-width="5" d="M40 136L53 143"/>
      <circle cx="45" cy="146" r="7.5"/>

      <g class="head">
        <path v-if="name==='Ryu'" :fill="paint('hair')" d="M38 98L16 98L28 82L4 70L26 60L8 36L36 38L32 8L58 24L70 -8L88 16L108 -10L118 20L144 4L142 34L170 28L152 54L176 64L154 78L166 96L142 98Z"/>
        <path v-else-if="name==='Kuro'" :fill="paint('hair')" d="M36 104L18 108L28 92L8 86L24 70L14 58L28 50Q36 12 74 16L84 6L92 14L108 4L112 16Q152 20 154 54L168 60L156 72L170 88L152 92L162 108L144 104Z"/>
        <path v-else-if="name==='Hayate'" :fill="paint('hair')" d="M36 96L18 98L28 82L6 76L26 64L6 46L32 44L22 18L48 28L52 -2L70 18L84 -10L98 16L118 -8L122 20L146 4L144 30L172 26L154 50L178 58L156 70L170 86L150 86L158 100L140 98Z"/>
        <path v-else :fill="paint('hair')" d="M32 104Q8 12 92 14Q168 10 152 102L142 110L44 112Z"/>
        <path fill="none" d="M36 84Q24 80 28 94Q32 104 42 98M144 84Q156 80 152 94Q148 104 138 98" :style="{fill:palette.skin}"/>
        <path :fill="paint('skin')" d="M42 62Q36 100 66 113Q90 123 114 113Q142 100 138 62L94 38Z"/>

        <path v-if="name==='Ryu'" :fill="paint('hair')" d="M30 78Q28 34 70 30L112 30Q150 38 146 82L134 62L126 80L110 56L99 77L85 56L71 78L60 60L47 90L42 106Q30 98 30 78Z"/>
        <path v-else-if="name==='Kuro'" :fill="paint('hair')" d="M28 82Q26 32 72 28L110 28Q152 36 148 88L136 66L128 92L112 60L101 88L86 58L73 86L62 62L49 98L40 110Q28 102 28 82Z"/>
        <g v-else-if="name==='Hayate'">
          <path :fill="paint('hair')" d="M34 62Q40 32 92 30Q142 32 148 60L138 44L128 56L116 40L104 54L92 38L78 54L68 40L54 58L46 46Z"/>
          <path fill="#2f3566" d="M33 60Q90 36 149 58L149 73Q90 51 33 75Z"/>
          <path fill="#e4ebf8" d="M70 45Q92 41 114 45L114 62Q92 57 70 62Z"/>
          <path fill="#5a6690" stroke-width="1" d="M92 45L94.5 50L100 52L94.5 54L92 59L89.5 54L84 52L89.5 50Z"/>
          <path :fill="paint('hair')" d="M38 70L28 98L46 88L50 70ZM144 68L154 96L136 86L132 68Z"/>
        </g>
        <g v-else :fill="paint('hair')">
          <path d="M30 88Q26 42 104 34Q88 62 58 72L46 112Q32 106 30 88ZM104 34Q148 38 150 90L140 110Q140 74 118 58Q109 48 104 34Z"/>
          <path d="M101 36Q90 58 99 78Q104 56 109 40Z"/>
        </g>
        <path v-if="name!=='Hayate'" stroke="#fff" stroke-width="3" opacity=".42" fill="none" d="M52 48Q60 41 68 40M76 38L82 37M116 40L126 46"/>

        <g stroke="none" fill="#ff7d7a" opacity=".3">
          <ellipse cx="62" cy="103" rx="11" ry="5.5"/><ellipse cx="126" cy="103" rx="11" ry="5.5"/>
        </g>
        <g transform="translate(96.5 87) scale(.88 .84) translate(-96.5 -85)"><DollEyes :iris="palette.iris" :glow="palette.glow" :hurt="hurt"/></g>
        <path v-if="!hurt" fill="none" :stroke="palette.hair[1]" stroke-width="4.2"
          :d="name==='Kuro' ? 'M66 69L87 70M107 70L128 69' : name==='Shion' ? 'M66 69L88 72M106 67Q117 60 129 65' : 'M66 66L88 73M106 73L128 66'"/>
        <g v-if="name==='Ryu'" stroke="#c8604f" stroke-width="2.2"><path d="M54 98L66 107M65 98L56 107"/></g>
        <path v-else-if="name==='Hayate'" fill="#fff4dc" stroke="#c79a6a" stroke-width="1.4" d="M118 101L134 95L137 102L121 108Z"/>
        <circle v-else-if="name==='Shion'" cx="129" cy="99" r="1.5" :fill="palette.ink"/>

        <path v-if="hurt" fill="none" stroke-width="2.4" d="M86 107L91 103L96 107L101 103L106 107"/>
        <path v-else-if="attacking || name==='Hayate'" fill="#a62f4e" stroke-width="2" d="M84 101Q96 105 109 100Q106 117 95 116Q86 115 84 101Z"/>
        <path v-else-if="name==='Ryu'" fill="#fff" stroke-width="2.2" d="M84 103Q98 106 112 98Q108 113 96 112Q87 111 84 103Z"/>
        <path v-else-if="name==='Shion'" fill="none" stroke-width="2.2" d="M86 104Q96 112 108 102"/>
        <path v-else fill="none" stroke-width="2.2" d="M89 106Q97 109 104 105"/>

        <g v-if="name==='Ryu'" fill="#fff0c9">
          <path d="M42 40Q24 20 34 -12Q42 6 62 26Z"/><path d="M138 40Q156 20 146 -12Q138 6 118 26Z"/>
          <path stroke="#8a3a34" fill="none" d="M38 26L48 20M142 26L132 20"/>
        </g>
        <g v-else-if="name==='Shion'" transform="rotate(-5 92 30)" fill="#2c2333">
          <path d="M46 32Q42 -12 70 -15Q92 -7 114 -16Q140 -12 138 30Q92 18 46 32Z"/>
          <path fill="#c4213f" d="M46 32L45 20Q92 5 138 18L138 30Q92 18 46 32Z"/>
          <path d="M4 48Q40 24 92 24Q150 22 178 42Q150 50 92 44Q40 44 4 48Z"/>
          <g transform="translate(56 22)" fill="#ff5673" stroke-width="1.6">
            <path fill="#4f8f5a" d="M-6 4Q-22 4 -24 -8Q-10 -8 -6 4Z"/>
            <path v-for="n in 5" :key="n" :transform="'rotate('+n*72+')'" d="M0 0Q-10 -8 0 -13Q10 -8 0 0Z"/><circle r="3.4" fill="#ffe08a"/>
          </g>
        </g>
        <HairPin :look="look"/>
      </g>
      <path v-if="(name==='Hayate' || name==='Ryu') && look.cut!=='lace' && look.cut!=='sailor'" :fill="name==='Ryu' ? '#ffb23c' : '#ff7a2a'" d="M60 112Q88 104 116 112L119 124Q88 134 57 124Z"/>
      <path v-else-if="look.cut==='cape'" :fill="bright" d="M60 115Q88 117 116 115L118 124Q88 134 58 124Z"/>

      <g class="arm">
        <path :fill="name==='Ryu' && (look.cut==='original' || look.cut==='cape') ? palette.skin : cloth" d="M110 110Q130 110 138 130L126 145L106 132Z"/>
        <CastHands v-if="look.attack!=='classic'" :attack="look.attack" :active="attacking"/>
        <g v-else class="weapon">
          <g v-if="name==='Ryu'" transform="translate(132 126)">
            <path fill="#ff5a2a" d="M-15 12Q-27 -12 -10 -36Q-9 -20 0 -24Q-2 -44 14 -58Q12 -34 22 -28L27 -40Q36 -10 20 11Q2 24 -15 12Z"/>
            <path fill="#ffb52e" stroke="none" d="M-9 9Q-16 -9 -4 -22Q-2 -10 5 -16Q4 -30 12 -38Q12 -20 18 -13Q22 2 13 9Q2 16 -9 9Z"/>
            <path fill="#fff0a0" stroke="none" d="M-3 7Q-6 -5 3 -11Q5 -3 10 -8Q15 2 8 7Q2 10 -3 7Z"/>
          </g>
          <g v-else-if="name==='Kuro'">
            <path fill="#8ff0ff" stroke-width="2" d="M126 134L158 48L172 26L170 52L136 138Z"/>
            <path fill="#2b2f4c" stroke="none" d="M130 134L160 54L167 40L166 54L134 136Z"/>
            <path stroke-width="7" d="M119 127L144 138M129 134L121 153"/><path stroke="#dfe6fb" stroke-width="3" d="M120 127L143 137"/>
          </g>
          <g v-else-if="name==='Hayate'" transform="translate(150 106) rotate(16)">
            <path fill="#55618f" d="M0 -34L9 -9L34 0L9 9L0 34L-9 9L-34 0L-9 -9Z"/>
            <path fill="#e8eefb" stroke-width="1.4" d="M0 -21L6 -6L21 0L6 6L0 21L-6 6L-21 0L-6 -6Z"/><circle r="4.5" fill="#ff8a2b"/>
          </g>
          <g v-else>
            <path stroke-width="7" d="M112 170L152 84"/><path stroke="#5a4568" stroke-width="2.6" d="M112 170L152 84"/>
            <path stroke="#ffcf55" stroke-width="6" d="M148 93L151 86"/><circle cx="155" cy="77" r="9" fill="#d8284a"/><circle cx="152" cy="74" r="2.4" fill="#fff" stroke="none"/>
          </g>
          <circle cx="128" cy="137" r="8.5"/>
        </g>
      </g>
    </g>
    <g v-if="attacking && look.attack==='classic'" class="arc" fill="var(--aura)" stroke="white" stroke-width="1.5">
      <path v-for="k in 4" :key="k" :d="spark" :transform="'translate('+(162+13*(k%2))+' '+(18+k*31)+') rotate('+(k*24-30)+') scale(1.2)'"/>
    </g>
  </svg>
</template>

<style scoped>
svg { width:100%; display:block; overflow:visible }
.body { transform-origin:88px 151px; animation:breath 1.8s ease-in-out infinite alternate }
.head { transform-origin:90px 116px; animation:nod 2.4s ease-in-out infinite alternate }
.tails { transform-origin:72px 120px; animation:wave 1.7s ease-in-out infinite alternate }
.attacking .tails { animation:flop var(--cast-time,.46s) }
.attacking .arm:has(.weapon) { transform-origin:108px 129px; animation:cast .43s ease-out }
.attacking .weapon { transform-origin:128px 137px; animation:flick .43s ease-in-out }
.arc { transform-origin:95px 90px; animation:glitter .43s both; filter:drop-shadow(0 0 5px var(--aura)) }
.arc path:nth-child(even) { fill:#fff1b0 }
@keyframes glitter { 0%,23% { opacity:0; transform:rotate(-45deg) scale(.6) } 46% { opacity:1 } 100% { opacity:0; transform:rotate(36deg) scale(1.28) } }
@keyframes breath { to { transform:scale(1.01,.98) } }
@keyframes nod { to { transform:rotate(2.5deg) } }
@keyframes wave { to { transform:rotate(-5deg) } }
@keyframes flop { 35% { transform:rotate(-16deg) } 70% { transform:rotate(8deg) } }
@keyframes cast { 20% { transform:rotate(-23deg) } 50% { transform:rotate(18deg) } }
@keyframes flick { 25% { transform:rotate(-18deg) } 52% { transform:rotate(37deg) } }
@media (prefers-reduced-motion:reduce) { * { animation:none!important } .arc { display:none } }
</style>
