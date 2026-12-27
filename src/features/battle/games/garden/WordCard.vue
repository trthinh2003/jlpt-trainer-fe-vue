<script setup lang="ts">
import { gloss } from '@/shared/i18n/meanings'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import type { Word } from './garden'

defineProps<{ word: Word }>()
</script>

<template>
  <div class="card">
    <div class="face">
      <strong lang="ja">{{ word.word }}</strong>
      <PronunciationButton :text="word.word" :reading="word.reading" />
    </div>
    <div v-if="word.reading && word.reading !== word.word" class="reading" lang="ja">{{ word.reading }}</div>
    <div class="meaning">{{ gloss(word.meaning, word.word) }}</div>
    <div v-if="word.exampleSentence" class="example">
      <span lang="ja">{{ word.exampleSentence }}</span>
      <small v-if="word.exampleSentenceMeaning">{{ word.exampleSentenceMeaning }}</small>
    </div>
  </div>
</template>

<style scoped>
.card { text-align:center; overflow-wrap:anywhere; color:#302643 }
.face { display:flex; align-items:center; justify-content:center; gap:10px; flex-wrap:wrap }
strong { font-size:clamp(28px,4.4vh,44px); line-height:1.2 }
.reading { color:#a0415c; font-size:17px }
.meaning { font-weight:700; font-size:clamp(16px,2.4vh,22px); color:#126251; margin-top:2px }
.example { margin-top:8px; padding-top:8px; border-top:1px dashed #dccdbb; font-size:15px; line-height:1.45 }
small { display:block; color:#694e50; font-size:13px }
</style>
