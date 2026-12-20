<script setup lang="ts">
import type { Attack } from '../../logic/avatars'
defineProps<{ attack:Attack; active:boolean }>()
</script>

<template>
  <g :class="[attack,{ cast:active }]" stroke="#46274c" stroke-width="2.4" fill="#ffe3cf">
    <g v-if="attack==='staff'">
      <path stroke-width="7" d="M118 157L154 78"/>
      <path stroke="#ffdc8a" stroke-width="3" d="M118 157L154 78"/>
      <g transform="translate(155 75) rotate(20)">
        <path fill="#ffe087" d="M0 -27L9 -10L23 -5L12 10L0 25L-14 10L-23 -5L-8 -11Z"/>
        <path fill="#574299" d="M0 -17L13 0L0 16L-13 0Z"/>
        <path fill="var(--aura,#99efff)" stroke="white" d="M0 -12L7 0L0 11L-7 0Z"/>
      </g>
    </g>
    <g v-else-if="attack==='bubble'" transform="translate(121 119) rotate(-12)">
      <path fill="#f981a0" d="M4 4H17L12 30H0Z"/>
      <circle cx="23" cy="-12" r="12" fill="#91eeff"/>
      <circle cx="20" cy="-16" r="4" fill="white" stroke="none"/>
      <rect y="-9" width="48" height="24" rx="11" fill="#ffe585"/>
      <rect x="41" y="-12" width="11" height="30" rx="5" fill="#65d5e5"/>
      <path fill="white" d="M19 -6L22 1L30 3L22 5L19 12L16 5L9 3L16 1Z"/>
    </g>
    <g v-else-if="attack==='sound'" transform="translate(127 137) rotate(28)">
      <path fill="#4e3677" d="M-9 -34H9L4 12H-4Z"/>
      <rect x="-14" y="-60" width="28" height="32" rx="13" fill="#7ef2ed"/>
      <path fill="none" stroke="#826bc5" d="M-13 -45H13M-11 -38H11M-8 -52H8"/>
      <path stroke="#ffe897" d="M-6 -23H6"/>
    </g>
    <g v-else>
      <path d="M118 135Q123 112 128 116L128 123Q146 111 141 130L136 141Z"/>
      <circle cx="153" cy="119" r="15" fill="var(--aura,#9af)" stroke="white" opacity=".88"/>
      <path fill="white" stroke="none" d="M153 106L156 116L164 119L156 122L153 132L150 122L141 119L150 116Z"/>
      <g class="support">
        <path d="M65 153Q86 132 109 133L111 148Q86 160 65 153Z" fill="#fff1dc"/>
        <ellipse cx="111" cy="140" rx="11" ry="8"/>
      </g>
    </g>
    <circle cx="127" cy="137" r="9"/>
  </g>
</template>

<style scoped>
.cast { transform-origin:115px 132px; animation:raise var(--cast-time,.46s) ease-out }
.cast.bubble { animation-name:recoil }
.cast.palm { animation-name:push }
.cast.sound { animation-name:sing }
.support { opacity:0 }
.cast .support { opacity:1 }
@keyframes raise { 15% { transform:rotate(-21deg) } 44% { transform:rotate(34deg) } }
@keyframes recoil { 18% { transform:translateX(5px) } 34% { transform:translateX(-9px) rotate(-13deg) } }
@keyframes push { 16% { transform:translate(-12px,4px) } 42% { transform:translate(14px,-6px) } }
@keyframes sing { 32%,58% { transform:translate(-13px,-5px) rotate(-24deg) } }
@media(prefers-reduced-motion:reduce) { * { animation:none!important } }
</style>
