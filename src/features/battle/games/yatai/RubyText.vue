<script setup lang="ts">
import { pieces, type Ruby } from './dishes'

withDefaults(defineProps<{ text: Ruby; kana?: boolean }>(), { kana: true })
</script>

<template>
  <span lang="ja"><template v-for="({ base, reading }, i) in pieces(text)" :key="i"><ruby v-if="kana && reading">{{ base }}<rt>{{ reading }}</rt></ruby><template v-else>{{ base }}</template></template></span>
</template>

<style scoped>
ruby { ruby-align:center }
rt { font-size:.58em; font-weight:400; color:inherit; opacity:.86; user-select:none }
</style>
