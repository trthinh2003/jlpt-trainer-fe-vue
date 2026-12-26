<template>
  <g class="hat" stroke="#322140" stroke-width="2.6">
    <path fill="#432453" d="M-1 72Q0 42 60 29Q135 11 167 46Q177 60 146 67Q104 31 44 72Q12 92 -1 72Z"/>
    <path fill="#634399" d="M15 65Q39 43 48 7Q67 9 79 -12Q89 -26 123 -14L143 3L107 -3Q126 9 143 40Q80 27 15 65Z"/>
    <path fill="#8664c0" stroke="none" d="M53 11Q68 12 83 -10Q90 -22 116 -13Q85 -13 83 9L59 17L45 39L33 48Z"/>
    <path fill="#302445" d="M34 43L44 25Q89 -1 129 17L140 34Q91 17 34 43Z"/>
    <path fill="none" stroke="#ffca68" d="M41 35Q80 13 129 24M8 65Q83 15 158 46M138 2L144 17"/>
    <path fill="#ffe794" d="M144 10L147 18L154 21L147 24L144 33L141 24L134 21L141 18Z"/>
    <g transform="translate(61 29) rotate(-13)">
      <path fill="#fabe79" d="M-19 0L-8 -4L0 -16L7 -5L19 0L8 5L0 17L-7 5Z"/>
      <path fill="#a7f5ed" d="M-6 0L0 -9L6 0L0 10Z"/>
      <path fill="none" stroke="#ffc474" stroke-width="1.6" d="M6 1Q29 18 48 -2M7 1Q29 10 46 -2"/>
    </g>
    <path stroke="none" fill="#fff9c3" d="M90 -11L92 -6L97 -4L92 -2L90 3L88 -2L83 -4L88 -6ZM63 12L65 15L68 16L64 17L63 21L62 17L59 16L62 15Z"/>
    <path stroke="#ffd47b" d="M13 74L14 93"/>
    <path fill="#70ecde" d="M14 85L20 97L14 104L8 97Z"/>
  </g>
</template>
<style scoped>
.hat { transform-origin:92px 46px; animation:bob 2.1s ease-in-out infinite alternate }
@keyframes bob { to { transform:rotate(-3deg) } }
@media(prefers-reduced-motion:reduce) { .hat { animation:none } }
</style>
