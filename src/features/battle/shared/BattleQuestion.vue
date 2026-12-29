<script setup lang="ts">
import { choiceLabels } from '@/shared/i18n/meanings'
defineProps<{
  question: { id: number | string; prompt: string; choices: string[] }
  disabled: boolean
  /** Set by games where a choice can still change before it counts. */
  chosen?: number | null
}>()
const emit = defineEmits<{ answer: [id: number | string, choice: string] }>()
</script>

<template>
  <h1 lang="ja">{{ question.prompt }}</h1>
  <div class="options">
    <button v-for="(choice, index) in choiceLabels(question.choices)" :key="index" type="button" :disabled="disabled" :aria-keyshortcuts="String(index + 1)"
      :aria-pressed="chosen === undefined ? undefined : chosen === index"
      @click="emit('answer', question.id, question.choices[index])">
      <kbd aria-hidden="true">{{ index + 1 }}</kbd>{{ choice }}
    </button>
  </div>
</template>

<style scoped>
h1 {
  margin: 0 0 12px;
  font-size: clamp(40px, 7vw, 60px);
  line-height: 1.2
}

.options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px
}

button {
  overflow-wrap: anywhere;
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px 12px;
  text-align: left
}

kbd {
  font: 600 12px system-ui;
  color: #61445c;
  background: #f1ebe2;
  padding: 4px 7px;
  border-radius: 6px
}

@media (pointer:coarse) {
  kbd {
    display: none
  }

  button {
    justify-content: center;
    text-align: center
  }
}

@media (hover:hover) {
  .options button:hover {
    background: #fff1d8
  }
}

@media(max-height:540px) and (orientation:landscape) {
  h1 {
    font-size: 34px
  }
}
</style>
