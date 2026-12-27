<script setup lang="ts">
import { computed, ref } from 'vue'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import { tr } from '@/shared/i18n'
import type { Example } from '../content/kit'
import type { Option, Question } from '../questions'
import { meaningOf, say } from '../text'
import JapaneseText from './JapaneseText.vue'

const { question, missed } = defineProps<{ question: Question; passage?: Example[]; missed: boolean }>()
const emit = defineEmits<{ answer: [right: boolean] }>()
const selected = ref<number>()
const placed = ref<number[]>([])
const solved = ref(false)
const failed = ref(false)
const hinted = ref(false)
const shown = ref(false)

const mark = question.cue?.match(/^(.*)【(.+)】(.*)$/)
const full = computed(() => question.cue?.replace('＿', solved.value ? wordOf(question.options[question.answer]) : '＿'))
const speech = computed(() => question.audio ?? (solved.value ? full.value?.replace(/[【】]/g, '') : undefined))

const wordOf = (option: Option) => Array.isArray(option) ? '' : option.ja

function settle(right: boolean, repeated: boolean) {
  if (!right && missed && !repeated) hinted.value = true
  solved.value = right
  failed.value = !right
  emit('answer', right)
}
function choose(i: number) {
  if (solved.value) return
  const repeated = selected.value === i
  selected.value = i
  settle(i === question.answer, repeated)
}
function place(i: number) {
  placed.value.push(i)
  if (placed.value.length < question.options.length) return
  const sentence = question.order!.first + placed.value.map(n => wordOf(question.options[n])).join('')
  settle(question.order!.sentences.includes(sentence), false)
}
function remove(i: number) {
  if (solved.value) return
  placed.value = placed.value.filter(n => n !== i)
  failed.value = false
}
</script>

<template>
  <div class="practice">
    <p class="task">{{ tr(question.task) }}</p>
    <JapaneseText v-if="question.passage && passage" :lines="passage" />
    <p v-if="question.meaning" class="prompt">{{ question.passage ? say(question.meaning) : meaningOf(question.meaning) }}</p>
    <div v-if="question.cue" class="cue" :class="{ listen: question.heard }">
      <PronunciationButton v-if="speech" :text="speech" :label="tr('câu hỏi')" />
      <button v-if="question.heard && !shown && !solved" type="button" class="reveal" @click="shown = true">{{ tr('Hiện chữ') }}</button>
      <p v-else>
        <b lang="ja"><template v-if="mark">{{ mark[1] }}<mark>{{ mark[2] }}</mark>{{ mark[3] }}</template><template v-else>{{ full }}</template></b>
        <small v-if="question.kana && !solved" lang="ja">{{ question.kana }}</small>
      </p>
    </div>

    <template v-if="question.order">
      <div class="sentence" :class="{ right: solved, wrong: failed }" role="group" :aria-label="tr('Câu đang xếp')">
        <span class="piece" lang="ja">{{ question.order.first }}</span>
        <button v-for="i in placed" :key="i" type="button" class="piece" lang="ja" :disabled="solved" @click="remove(i)">{{ wordOf(question.options[i]) }}</button>
      </div>
      <div class="pool">
        <template v-for="(option, i) in question.options" :key="i">
          <button v-if="!placed.includes(i)" type="button" class="piece" lang="ja" @click="place(i)">{{ wordOf(option) }}</button>
        </template>
        <button v-if="failed" type="button" class="reveal" @click="placed = []; failed = false">{{ tr('Xếp lại') }}</button>
      </div>
    </template>
    <div v-else class="answers" :class="{ pairs: question.options.length === 4 }">
      <button v-for="(option, i) in question.options" :key="i" type="button" :disabled="solved"
        :class="{ right: selected === i && solved, wrong: selected === i && !solved }" @click="choose(i)">
        <template v-if="Array.isArray(option)">{{ question.passage ? say(option) : meaningOf(option) }}</template>
        <span v-else lang="ja">{{ option.ja }}<small v-if="option.kana">{{ option.kana }}</small></span>
      </button>
    </div>

    <p role="status" class="feedback" :class="{ mistake: !solved }">
      <template v-if="solved || failed">
        <b>{{ solved ? tr('Đúng rồi!') : tr('Thử lại nhé!') }}</b> <span v-if="solved || hinted">{{ say(question.hint) }}</span>
      </template>
    </p>
  </div>
</template>

<style scoped>
.task { margin: 12px 0 14px; color: #475466; font-weight: 700; }
.prompt { margin: 0 0 16px; font-size: 1.2rem; font-weight: 700; }
.cue { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 14px; min-height: 84px; margin-bottom: 18px; padding: 14px; border-radius: 16px; background: #f5efe1; }
.cue p { margin: 0; text-align: center; }
.cue b { font-size: clamp(1.25rem, 3.4vw, 1.7rem); font-weight: 700; line-height: 1.6; }
.cue small { display: block; color: #5d594d; font-size: .95rem; }
.cue :deep(.pronunciation) { flex-wrap: wrap; justify-content: center; }
.listen :deep(.pronunciation-button) { width: 64px; height: 64px; border-radius: 50%; background: #135b51; color: #fff; border: 0; }
.listen :deep(.pronunciation-button svg) { width: 28px; height: 28px; }
mark { background: none; color: #a62b2b; border-bottom: 3px solid #e4a59a; padding: 0 2px; }
.reveal { min-height: 44px; padding: 6px 10px; border: 0; background: none; color: #135b51; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.answers { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr)); gap: 10px; }
.answers.pairs { grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); }
.answers button, .piece { min-height: 54px; padding: 10px 14px; border: 2px solid #ded5c5; border-radius: 12px; background: #fff; box-shadow: 0 3px 0 #ede4d6; color: #18304a; font-weight: 700; line-height: 1.35; }
.answers [lang=ja] { font-size: 1.15rem; }
.answers small { display: block; color: #5d594d; font-size: .85rem; font-weight: 400; }
.piece { min-height: 48px; font-size: 1.15rem; }
span.piece { display: inline-flex; align-items: center; box-shadow: none; background: #f5efe1; }
.sentence, .pool { display: flex; flex-wrap: wrap; gap: 8px; }
.sentence { min-height: 76px; padding: 12px; margin-bottom: 14px; border: 2px dashed #cdbfa6; border-radius: 14px; }
.pool { min-height: 50px; }
.answers .wrong { background: #fff0ea; border-color: #b63531; }
.sentence.wrong { border-color: #b63531; }
.answers .right { background: #e2f3e9; border-color: #135b51; }
.sentence.right { background: #e2f3e9; border: 2px solid #135b51; }
button:disabled { cursor: default; }
button:focus-visible { outline: 3px solid #a63337; outline-offset: 2px; }
@media (hover: hover) {
  .answers button:not(:disabled, .wrong):hover, button.piece:not(:disabled):hover { border-color: #135b51; }
}
.feedback { margin: 18px 0 0; min-height: 24px; color: #135b51; }
.feedback.mistake { color: #a52a2a; }
</style>
