<script setup lang="ts">
import { useId } from 'vue'
import Headset from './Headset.vue'
import StarHat from './StarHat.vue'

defineProps<{ witch:boolean; hurt:boolean; attacking:boolean }>()
const id = useId()
const paint = (name:string) => 'url(#' + id + name + ')'
</script>

<template>
  <g stroke="#653b59" stroke-width="1.3">
    <defs>
      <radialGradient :id="id+'skin'" cx=".59" cy=".64" r=".6">
        <stop stop-color="#fffdf0"/><stop offset=".63" stop-color="#ffe8d9"/>
        <stop offset=".9" stop-color="#ffb8ad"/><stop offset="1" stop-color="#c27381"/>
      </radialGradient>
      <radialGradient :id="id+'locks'" cx=".67" cy=".25" r=".79">
        <stop :stop-color="witch?'#fff8e7':'#ffddd9'"/>
        <stop offset=".35" :stop-color="witch?'#e4daef':'#fca3cf'"/>
        <stop offset=".65" :stop-color="witch?'#a9a6cf':'#b369be'"/>
        <stop offset=".91" :stop-color="witch?'#746599':'#694790'"/>
        <stop offset="1" :stop-color="witch?'#b5eeee':'#78dcea'"/>
      </radialGradient>
      <linearGradient :id="id+'gem'" x2=".1" y2="1">
        <stop stop-color="#200e2a"/><stop offset=".34" :stop-color="witch?'#6b203e':'#38206b'"/>
        <stop offset=".68" :stop-color="witch?'#ee5966':'#9661e5'"/>
        <stop offset=".85" :stop-color="witch?'#ffb668':'#f293f3'"/>
        <stop offset="1" :stop-color="witch?'#fff9af':'#81ffff'"/>
      </linearGradient>
      <radialGradient :id="id+'rose'">
        <stop stop-color="#ff6e80" stop-opacity=".83"/><stop offset="1" stop-color="#ff8c8c" stop-opacity="0"/>
      </radialGradient>
      <linearGradient :id="id+'shine'">
        <stop stop-color="white" stop-opacity="0"/><stop offset=".62" stop-color="#fff9e8" stop-opacity=".97"/>
        <stop offset="1" stop-color="white" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path :fill="paint('locks')" d="M21 74C15 -10 152 -9 151 74Q155 107 136 118L138 109Q131 126 105 121L57 120Q15 115 21 74Z"/>
    <path :fill="paint('skin')" d="M39 66C23 127 103 128 130 113Q150 102 140 62L103 33Z"/>
    <path fill="#9a476d" opacity=".22" stroke="none" d="M44 93L49 50L126 40L140 81Q121 75 111 61L113 77L98 69L98 75Q83 71 72 55Q71 68 54 77Z"/>
    <g v-for="(x,i) in [69,119]" :key="x" :transform="'translate('+x+' 86)'">
      <g :transform="i?'scale(-1 1)':undefined">
        <ellipse cx="-10" cy="15" rx="16" ry="8" stroke="none" :fill="paint('rose')"/>
        <path d="M-16 17L-14 14M-12 17L-10 14M-8 17L-6 14" stroke="#dc6573" stroke-width=".8"/>
        <path d="M-10 -21Q-1 -26 9 -19" fill="none" stroke="#a55668"/>
      </g>
      <path v-if="hurt" :transform="i?'scale(-1 1)':undefined" d="M-9 -6L9 1L-10 9" stroke="#53213a" stroke-width="4.5" fill="none"/>
      <path v-else-if="!witch && attacking && !i" d="M-15 -4L-11 0Q-2 -7 11 2" stroke-width="4" fill="none"/>
      <g v-else class="blink">
        <ellipse rx="16" ry="16.6" fill="#fffcf6" stroke="none"/>
        <ellipse cx="1" rx="13.3" ry="16.4" :fill="paint('gem')" stroke="#642846"/>
        <g stroke="none">
          <ellipse cx="1" cy="-2" rx="8.5" ry="11" fill="#260c37" opacity=".48"/>
          <path fill="#fff4e5" opacity=".5" d="M-11 4Q1 18 13 4Q1 24 -11 4"/>
          <g v-if="witch" transform="translate(2 4)" fill="#fff1d3">
            <ellipse v-for="k in 5" :key="k" :transform="'rotate('+k*72+')'" cy="-4" rx="2.8" ry="4" opacity=".86"/>
            <circle r="2.6" fill="#ffb55e"/>
          </g>
          <path v-else fill="#fff" d="M5 0Q6 5 11 6Q6 7 5 13Q4 7 -1 6Q4 5 5 0"/>
          <circle cx="-5" cy="-7" r="4.1" fill="white"/>
          <circle cx="8" cy="-6" r="2.3" fill="white"/>
          <circle cx="-8" cy="2" r="1.4" fill="#fff9da"/>
          <circle cx="-4" cy="11" r="1.8" fill="white"/>
        </g>
        <path :transform="i?'scale(-1 1)':undefined" fill="#32182c" stroke="none"
          d="M-15 3Q-16 -6 -21 -10L-15 -9L-18 -16L-12 -13L-13 -19L-7 -16Q9 -21 16 -5C6 -17 -12 -16 -15 3"/>
      </g>
    </g>
    <path v-if="hurt" fill="#fe7486" d="M86 111Q94 102 102 111Z"/>
    <path v-else-if="attacking" fill="#ff90a0" d="M86 106Q94 109 102 106Q95 118 86 106Z"/>
    <path v-else fill="none" d="M84 106Q88 112 94 106Q99 112 104 106"/>
    <g class="fringe">
      <path :fill="paint('locks')" d="M24 86C9 5 125 -11 146 51Q160 81 135 107L138 83Q129 58 112 49L116 68Q107 66 99 57L103 72Q85 68 73 47Q69 66 52 73L56 61Q34 101 62 111Q31 116 24 86Z"/>
      <path fill="#603574" opacity=".24" stroke="none" d="M64 34Q43 64 44 91L56 61L52 73Q70 66 73 46Q83 65 103 72Q82 52 85 26Q76 44 84 54L71 37L67 54L60 61Z"/>
      <path :fill="paint('shine')" stroke="none" d="M36 47Q75 17 140 43L137 51L119 46L119 49L104 43L100 48L87 44L87 39L68 42L62 48L56 46L31 58Z"/>
      <path fill="none" stroke="#fff8df" opacity=".78" d="M128 42Q143 55 144 72M40 50L35 62M86 37Q89 51 95 57"/>
      <path fill="none" stroke="#724471" stroke-width=".8" opacity=".6" d="M73 22Q67 50 57 59M102 19Q96 42 110 60M38 64Q27 98 50 106"/>
    </g>
    <StarHat v-if="witch"/>
    <Headset v-else/>
  </g>
</template>

<style scoped>
.blink { animation:blink 4.3s infinite }
.fringe { transform-origin:85px 31px; animation:sway 2.2s ease-in-out infinite alternate }
@keyframes blink { 50%,56% { transform:scaleY(1) } 53% { transform:scaleY(.05) } }
@keyframes sway { to { transform:rotate(-1.8deg) } }
@media(prefers-reduced-motion:reduce) { * { animation:none!important } }
</style>
