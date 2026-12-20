<script setup lang="ts">
import { fabrics, type Fashion } from '../../logic/avatars'
defineProps<{ look:Fashion }>()
</script>

<template>
  <g v-if="look.pin!=='none'" transform="translate(45 52) rotate(-22)" stroke-width="2.2" :fill="fabrics[look.fabric][2]">
    <g v-if="look.pin==='flower'">
      <path v-for="n in 5" :key="n" :transform="'rotate('+n*72+')'" d="M0 1Q-15 -19 -4 -21L0 -17L4 -21Q16 -19 0 1Z"/>
      <circle r="7" fill="#ffdc77"/>
    </g>
    <path v-else-if="look.pin==='bow'" d="M0 0Q-32 -31 -23 -3Q-30 17 -5 6L-17 25L-4 21L0 6L9 23L18 22L5 6Q30 17 23 -3Q32 -31 0 0Z"/>
    <g v-else>
      <path fill="#ffd464" d="M-16 9L-22 -15L-9 -7L0 -23L10 -7L22 -15L16 9Z"/>
      <path d="M-17 4H17V11H-17Z"/>
    </g>
    <path fill="white" stroke-width="1.5" d="M0 -9L6 -2L0 5L-6 -2Z"/>
  </g>
</template>
