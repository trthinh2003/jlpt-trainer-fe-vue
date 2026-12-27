<script setup lang="ts">
import { translatedMeaning as meaning, tr } from '@/shared/i18n'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import type { StudyItem } from './lessons'
import SaveCard from './SaveCard.vue'

defineProps<{ cards: StudyItem[] }>()
</script>

<template>
  <div class="cards" :class="{ single: cards.length === 1 }">
    <article v-for="item in cards" :key="item.pattern ?? item.text">
      <img :src="item.image" :alt="tr(item.meaning)" width="240" height="240" />
      <div class="caption">
        <div class="spoken">
          <b lang="ja">{{ item.pattern ?? item.text }}</b>
          <PronunciationButton :text="item.pattern ? item.example : item.reading" />
        </div>
        <small v-if="!item.pattern && item.text !== item.reading" lang="ja">{{ item.reading }}</small>
        <span>{{ meaning(item.meaning) }}</span>
        <p lang="ja">{{ item.example }}</p>
        <small v-if="item.exampleReading" lang="ja">{{ item.exampleReading }}</small>
        <small>{{ meaning(item.translation) }}</small>
        <SaveCard :item="item" />
      </div>
    </article>
  </div>
</template>

<style scoped>
.cards { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,155px),1fr)); gap: 12px; }
article { display: flex; flex-direction: column; background: #fff; border: 1px solid #e1d9c9; border-radius: 16px; overflow: hidden; }
img { width: 100%; height: auto; align-self: center; }
.caption { padding: 8px 13px; display: flex; flex-direction: column; flex: 1; font-size: .95rem; }
.spoken { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; }
.spoken :deep(.pronunciation) { flex-wrap: wrap; }
b { font-size: 1.25rem; }
small { font-size: .875rem; color: #595348; }
p { margin: 10px 0 2px; padding-top: 8px; border-top: 1px dashed #d9cdb9; }
.single article { flex-direction: row; }
.single img { width: 43%; }
.single .caption { padding: 16px; justify-content: center; }
@media(max-width: 550px) {
  .cards { grid-template-columns: 1fr; }
  article { flex-direction: row; }
  img, .single img { width: 36%; }
  .caption, .single .caption { padding: 8px; min-width: 0; }
  .single article { flex-direction: column; }
  .single img { width: min(100%,220px); }
}
</style>
