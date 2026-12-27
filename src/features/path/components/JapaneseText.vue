<script setup lang="ts">
import { ref } from 'vue'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import { tr } from '@/shared/i18n'
import type { Example } from '../content/kit'
import { meaningOf } from '../text'

/** A short text to read. Readings and meanings stay hidden until asked for. */
defineProps<{ lines: Example[] }>()
const kana = ref(false)
const meaning = ref(false)
</script>

<template>
  <div class="text">
    <p v-for="[ja, reading, vi, en] in lines" :key="ja">
      <span lang="ja">{{ ja }}</span>
      <small v-if="kana && reading !== ja" lang="ja">{{ reading }}</small>
      <small v-if="meaning">{{ meaningOf([vi, en]) }}</small>
    </p>
    <div class="aids">
      <PronunciationButton :text="lines.map(line => line[0]).join(' ')" :label="tr('cả đoạn')" />
      <label><input v-model="kana" type="checkbox" />{{ tr('Cách đọc') }}</label>
      <label><input v-model="meaning" type="checkbox" />{{ tr('Dịch nghĩa') }}</label>
    </div>
  </div>
</template>

<style scoped>
.text { padding: 14px 18px; border: 1px solid #ded5c5; border-left: 5px solid #c98b5b; border-radius: 10px; background: #fffaf0; margin-bottom: 18px; }
p { margin: 0 0 8px; font-size: 1.15rem; line-height: 1.7; }
small { display: block; font-size: .875rem; color: #5d594d; line-height: 1.4; }
.aids { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 18px; font-size: .9rem; }
label { display: flex; align-items: center; gap: 6px; min-height: 44px; font-weight: 700; color: #135b51; }
input { width: 18px; height: 18px; accent-color: #135b51; }
</style>
