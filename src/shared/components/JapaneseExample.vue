<script setup lang="ts">
import { computed } from 'vue'
import { exampleMeaning } from '@/shared/i18n/meanings'
import PronunciationButton from './PronunciationButton.vue'

const props = defineProps<{ sentence: string; translation?: string | null }>()
const meaning = computed(() => exampleMeaning(props.sentence, props.translation))
</script>

<template>
  <div v-if="sentence.trim()" class="example">
    <div class="pronunciation-line">
      <span lang="ja">{{ sentence }}</span>
      <PronunciationButton :text="sentence" />
    </div>
    <p v-if="meaning" class="example-translation">{{ meaning }}</p>
  </div>
</template>

<style scoped>
.example { white-space: pre-line; overflow-wrap: anywhere; }
.example-translation { margin: 4px 0 0; }
</style>
