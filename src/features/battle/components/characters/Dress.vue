<script setup lang="ts">
import { computed } from 'vue'
import { fabrics, type Fashion } from '../../logic/avatars'
const props = defineProps<{ look:Fashion }>()
const cloth = computed(() => fabrics[props.look.fabric])
</script>

<template>
  <g v-if="look.cut!=='original'" stroke="#41243e" :fill="cloth[1]" stroke-width="2.2">
    <g v-if="look.cut==='cape'">
      <path d="M62 112Q41 123 29 156Q58 172 88 143Q117 171 145 151L111 113Z"/>
      <path :fill="cloth[2]" d="M67 118L43 154Q76 147 86 126Q105 149 133 151L107 116Z"/>
      <path fill="#fff9eb" d="M53 115Q49 128 67 127Q84 137 88 123Q97 134 112 126Q128 126 119 112Z"/>
      <path fill="#ffe27d" stroke-width="1.4" d="M46 138L49 145L56 148L49 150L46 157L43 150L36 148L43 145Z"/>
    </g>
    <g v-else-if="look.cut==='lace'">
      <path fill="#fff9ed" d="M62 132L36 154Q37 163 49 160Q55 169 67 163Q77 172 88 165Q100 173 110 163Q122 168 127 160Q141 163 139 154L113 132Z"/>
      <path d="M66 112L63 134Q44 139 37 152Q88 170 139 152Q125 136 111 134L109 112Z"/>
      <path :fill="cloth[2]" d="M63 132L46 147Q57 156 70 149Q87 164 105 149Q118 157 130 147L111 132Z"/>
      <path stroke="#fff5e4" fill="none" stroke-width="3" d="M65 135Q87 140 111 135M80 141L76 149M97 141L101 149"/>
    </g>
    <g v-else>
      <path d="M63 118L66 133L43 156Q84 170 134 156L111 133L112 119Z"/>
      <path :fill="cloth[2]" d="M55 111L62 132L88 143L115 132L122 110Z"/>
      <path stroke="white" fill="none" d="M65 121L88 135L111 121M56 154Q88 162 122 154"/>
      <path fill="#fffaf6" d="M74 116L88 129L102 116Z"/>
    </g>
    <g v-if="look.print!=='plain'" fill="#fff9df" stroke="#552748" stroke-width=".75">
      <g v-for="n in 5" :key="n"
        :transform="'translate('+(88+(n-3)*14)+' '+(look.cut==='cape'?139+Math.abs(n-3)*5:151-Math.abs(n-3)*2)+')'">
        <path v-if="look.print==='stars'" d="M0 -6L2 -2L6 0L2 2L0 6L-2 2L-6 0L-2 -2Z"/>
        <path v-else-if="look.print==='hearts'" d="M0 5C-12 -3 -3 -7 0 -3C3 -7 12 -3 0 5Z"/>
        <circle v-else r="3"/>
      </g>
    </g>
    <path :fill="cloth[2]" d="M88 127Q61 111 67 139L88 133L109 139Q114 112 88 127Z"/>
    <path fill="#ffdf86" d="M88 121L96 129L88 138L80 129Z"/>
  </g>
</template>
