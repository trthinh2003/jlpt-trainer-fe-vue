<script setup lang="ts">
import { tr } from '@/shared/i18n'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'

const vowels = [
  { hiragana: 'あ', katakana: 'ア', romaji: 'a' },
  { hiragana: 'い', katakana: 'イ', romaji: 'i' },
  { hiragana: 'う', katakana: 'ウ', romaji: 'u' },
  { hiragana: 'え', katakana: 'エ', romaji: 'e' },
  { hiragana: 'お', katakana: 'オ', romaji: 'o' },
]
</script>

<template>
  <ul class="vowels" :aria-label="tr('Năm nguyên âm tiếng Nhật')">
    <li v-for="vowel in vowels" :key="vowel.romaji">
      <span lang="ja">{{ vowel.hiragana }} {{ vowel.katakana }}</span>
      <span class="muted">{{ vowel.romaji }}</span>
      <PronunciationButton :text="vowel.hiragana" :label="tr('âm {0}', [vowel.romaji])" />
    </li>
  </ul>
</template>

<style scoped>
.vowels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(68px, 1fr));
  gap: 8px;
  max-width: 480px;
  padding: 0;
  list-style: none;
}
.vowels li {
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 8px;
  border: 1px solid #dfd2c2;
  border-radius: 8px;
  background: #f9f4ea;
  text-align: center;
}
.vowels [lang="ja"] { font-size: 1.125rem; font-weight: 700; }
.vowels li :deep(.pronunciation) { flex-direction: column; overflow-wrap: anywhere; }
</style>
