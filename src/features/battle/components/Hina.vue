<script setup lang="ts">
defineProps<{ attacking: boolean; hurt: boolean }>()
</script>

<template>
  <svg viewBox="0 0 180 190" aria-hidden="true" fill="#ffdfc7" stroke="#432739"
    stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"
    :class="{ attacking, hurt }">
    <defs>
      <linearGradient id="hina-hair" x2="0" y2="1">
        <stop stop-color="#a85840"/><stop offset="1" stop-color="#562a36"/>
      </linearGradient>
      <linearGradient id="hina-eyes" x2="0" y2="1">
        <stop stop-color="#331a2c"/><stop offset=".65" stop-color="#9a4220"/><stop offset="1" stop-color="#ffba44"/>
      </linearGradient>
    </defs>
    <!-- Feet stay anchored during the idle breathing cycle. -->
    <path fill="#37334c" d="M63 148L55 170H72L86 148M96 145L105 170H120L115 146Z"/>
    <path fill="#793c3c" d="M54 164L70 166L74 175Q73 182 48 179Q43 174 54 164ZM103 165L120 163Q139 179 120 179H104Z"/>
    <path stroke="#ffd16b" d="M55 168L65 171M111 169L119 167"/>
    <g class="stance">
      <path class="ribbon" fill="#f34c59" d="M78 106Q40 128 9 106L22 126L7 134Q40 147 78 106Z"/>
      <path fill="#25455a" d="M66 129L48 155Q81 168 126 154L108 128Z"/>
      <path fill="none" stroke="#53778a" d="M77 141L69 155M90 142V157M102 142L109 154"/>
      <path fill="#12958f" d="M63 107L49 140L75 149L88 131L107 149L124 139L107 107Z"/>
      <path stroke="#fff4d5" stroke-width="6" d="M75 114L93 132M103 113L83 136"/>
      <path fill="#ef5157" d="M65 129Q89 136 110 129L112 138Q90 146 64 138Z"/>
      <path fill="#ffd060" d="M83 136L91 130L98 136L91 143Z"/>
      <g class="head">
        <path fill="#572c39" d="M31 73Q17 103 50 128L53 116L76 123L126 117L139 84Z"/>
        <circle cx="47" cy="34" r="26" fill="url(#hina-hair)"/>
        <path fill="none" stroke="#d88657" d="M30 33Q30 21 43 17M35 37Q37 26 48 23"/>
        <path fill="#fb435c" d="M44 56L12 45L22 61L12 76L46 65Z"/>
        <path fill="url(#hina-hair)" d="M34 92C12 4 143 -10 144 68Q147 96 128 110L45 107Z"/>
        <path d="M45 72Q43 111 91 114Q140 114 137 68L99 38Z"/>
        <path fill="#fbb997" d="M54 86C38 68 32 103 56 100"/>
        <path class="fringe" fill="url(#hina-hair)" d="M33 70Q42 42 71 39L110 36Q136 43 141 77Q121 71 111 50Q109 66 91 72L91 57Q80 72 61 74L55 108Q35 97 33 70"/>
        <path stroke="#d88560" stroke-width="5" d="M58 53L69 47M77 44L82 43M120 47L125 52"/>
        <g class="eyes">
          <g v-for="x in [78,118]" :key="x" :transform="'translate('+x+' 85)'">
            <ellipse rx="9" ry="12" fill="url(#hina-eyes)" stroke-width="2"/>
            <path fill="none" d="M-11 -11Q-6 -15 4 -12L9 -9"/>
            <circle cx="-3" cy="-5" r="3.6" fill="white" stroke="none"/>
            <circle cx="4" cy="5" r="1.8" fill="#fff6a6" stroke="none"/>
          </g>
        </g>
        <path stroke="#ff9490" stroke-width="5" d="M64 98H72M123 98H129"/>
        <path fill="#fa7672" stroke-width="2" d="M91 98Q98 101 105 98Q99 112 91 98Z"/>
        <g stroke-width="1.7">
          <path stroke="#ffbc40" d="M40 60L33 83M44 60V88"/>
          <circle cx="33" cy="83" r="4" fill="#ffbb42"/>
          <circle cx="44" cy="88" r="4" fill="#ffbb42"/>
          <circle v-for="i in 5" :key="i" cx="44" cy="44" r="8" fill="#ff6377" :transform="'rotate('+i*72+' 44 54)'"/>
          <circle cx="44" cy="54" r="6" fill="#ffdc77"/>
        </g>
      </g>
      <path fill="#f75657" d="M59 108Q89 121 119 110L112 121Q86 132 61 118Z"/>
      <path fill="#22b2a1" d="M62 117Q42 114 38 142L56 150L71 129Z"/>
      <path stroke="#fff6d9" stroke-width="5" d="M44 136L57 142"/>
      <circle cx="51" cy="149" r="7"/>
      <g class="arm">
        <path fill="#1eaf9e" d="M105 120Q115 111 135 128L123 149L102 134Z"/>
        <path stroke="#fff6d9" stroke-width="5" d="M115 139L125 125"/>
        <g class="sword">
          <path fill="#ffce83" d="M132 118Q150 99 164 54Q178 75 140 124Z"/>
          <path stroke="#fff8c5" d="M143 111L158 82"/>
          <path stroke-width="9" d="M117 150L136 120"/>
          <path stroke="#ff8466" d="M117 150L136 120"/>
          <path stroke-width="9" d="M125 113L147 127"/>
          <path stroke="#ffce49" stroke-width="4" d="M125 113L147 127"/>
          <circle cx="115" cy="154" r="5" fill="#ffce49"/>
          <circle cx="126" cy="136" r="9"/>
        </g>
      </g>
    </g>
    <path v-if="attacking" class="arc" stroke="none" fill="#fff8dc"
      d="M104 20Q232 82 146 172Q201 97 104 20"/>
  </svg>
</template>

<style scoped>
svg { width:100%; display:block; overflow:visible }
.stance { transform-origin:88px 148px; animation:breathe 1.7s ease-in-out infinite alternate }
.head { transform-origin:85px 114px; animation:tilt 2.4s ease-in-out infinite alternate }
.ribbon { transform-origin:76px 108px; animation:wave .85s ease-in-out infinite alternate }
.eyes { transform-origin:98px 85px; animation:blink 4.2s infinite }
.hurt .eyes { animation:none; transform:scaleY(.13) }
.attacking .arm { transform-origin:107px 123px; animation:swing .42s ease-out }
.attacking .sword { transform-origin:126px 136px; animation:cut .42s ease-out }
.arc { animation:flash .42s both; filter:drop-shadow(0 0 4px #ff685d) }
@keyframes breathe { to { transform:scale(1.012,.976) } }
@keyframes tilt { to { transform:rotate(3deg) } }
@keyframes wave { to { transform:rotate(11deg) } }
@keyframes blink { 49%,54% { transform:scaleY(1) } 51% { transform:scaleY(.08) } }
@keyframes swing { 18% { transform:rotate(-38deg) } 45%,58% { transform:rotate(14deg) } }
@keyframes cut { 20% { transform:rotate(-18deg) } 50%,60% { transform:rotate(49deg) } }
@keyframes flash { 0%,28%,78%,100% { opacity:0 } 42%,54% { opacity:1 } }
@media (prefers-reduced-motion:reduce) { * { animation:none!important } .arc { display:none } }
</style>
