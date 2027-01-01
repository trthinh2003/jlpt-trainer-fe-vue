<script setup lang="ts">
import { useSession } from '@/features/auth/store/session'
import { wordCard, type StudyCard } from '@/features/path/cards'
import AddCards from '@/features/path/components/AddCards.vue'
import { meaningOf, say } from '@/features/path/text'
import RubyText from '@/shared/components/RubyText.vue'
import { tr } from '@/shared/i18n'
import { CardType } from '@/shared/types/api'
import { computed, nextTick, onUnmounted, useTemplateRef, watch } from 'vue'
import { cast } from './cast'
import { codeOf } from './keys'
import type { Talking } from './useTalking'

const props = defineProps<{ talking: Talking }>()
const emit = defineEmits<{ leave: [] }>()
const { talk, state, line, written, shown, explained, aloud, speaking, say: repeat, pick, next } = props.talking
const panel = useTemplateRef('panel')
const onward = useTemplateRef('onward')
const { isAuthenticated } = useSession()
const cards = computed<StudyCard[]>(() => talk.value ? [
  ...talk.value.cards.words.map(wordCard),
  ...talk.value.cards.points.map(([text, level]) => ({ type: CardType.Grammar, text, level })),
] : [])
const verdicts = () => [tr('Chưa đúng'), tr('Hiểu được, nhưng chưa tự nhiên'), tr('Rất tự nhiên')]

function proceed() {
  if (state.value?.phase === 'done') emit('leave')
  else next()
}
watch(() => state.value?.phase, async (phase) => {
  await nextTick()
  if (!panel.value) return
  panel.value.scrollTop = 0
  if (phase === 'asking') panel.value.focus({ preventScroll: true })
  else onward.value?.focus({ preventScroll: true })
}, { immediate: true })

function keydown(event: KeyboardEvent) {
  if (event.ctrlKey || event.altKey || event.metaKey || event.repeat || !state.value) return
  const code = codeOf(event)
  if (code === 'Escape') emit('leave')
  else if (state.value.phase !== 'asking') {
    if (code !== 'KeyE') return
    proceed()
  } else if (/^(Digit|Numpad)[1-3]$/.test(code)) pick(state.value.choices[Number(code.at(-1)) - 1])
  else if (code === 'KeyR' && aloud.value && line.value) repeat()
  else if (code === 'KeyT') reveal()
  else return
  event.preventDefault()
}
const reveal = () => { written.value = true }
window.addEventListener('keydown', keydown)
onUnmounted(() => window.removeEventListener('keydown', keydown))
</script>

<template>
  <section v-if="talk && state" ref="panel" class="talk" tabindex="-1" :aria-label="tr('Hội thoại')">
    <header>
      <b><RubyText :text="cast[talk.who].name" /></b>
      <span class="role">{{ say(cast[talk.who].role) }}</span>
      <span class="level">N{{ talk.level }}</span>
      <button type="button" class="leave" @click="emit('leave')">{{ tr('Rời đi') }}</button>
    </header>

    <div v-if="line" aria-live="polite">
      <p v-if="shown" class="said"><RubyText :text="line.ja" /></p>
      <p v-else class="hidden" :class="{ speaking }">{{ tr('Nghe trước. Cần thì bấm “Hiện chữ”.') }}</p>
      <p v-if="explained || state.phase === 'done'" class="meaning">{{ meaningOf(line.meaning) }}</p>
    </div>

    <template v-if="state.phase === 'asking'">
      <div v-if="line" class="aids">
        <button v-if="aloud" type="button" @click="repeat()">{{ tr('Nghe lại') }} <kbd>R</kbd></button>
        <button v-if="!shown" type="button" @click="reveal">{{ tr('Hiện chữ') }} <kbd>T</kbd></button>
        <button v-else type="button" :aria-pressed="explained" @click="explained = !explained">{{ tr('Nghĩa') }}</button>
      </div>
      <p class="ask">{{ say(state.turn.ask) }}</p>
      <ol class="choices">
        <li v-for="(choice, i) in state.choices" :key="choice.ja">
          <button type="button" :disabled="state.tried.includes(choice)" @click="pick(choice)"><i aria-hidden="true">{{ i + 1 }}</i><RubyText :text="choice.ja" /></button>
        </li>
      </ol>
    </template>

    <template v-else>
      <div v-if="state.phase === 'judged' && state.picked" class="verdict" :class="`fit-${state.picked.fit}`" role="status">
        <b>{{ verdicts()[state.picked.fit] }}</b>
        <p class="mine"><RubyText :text="state.picked.ja" /> <small>{{ meaningOf(state.picked.meaning) }}</small></p>
        <p>{{ say(state.picked.why) }}</p>
      </div>
      <template v-else>
        <div class="verdict fit-2" role="status">
          <b>{{ say(talk.task) }} ✓</b>
          <p>{{ state.slips ? tr('Bạn đã thử lại {0} lần. Hai mẫu câu nên nhớ:', [state.slips]) : tr('Bạn trả lời tự nhiên ngay từ đầu. Hai mẫu câu nên nhớ:') }}</p>
        </div>
        <ul class="keep">
          <li v-for="[ja, meaning] in talk.keep" :key="ja"><RubyText :text="ja" /><span>{{ meaningOf(meaning) }}</span></li>
        </ul>
        <section v-if="isAuthenticated" class="cards">
          <p>{{ tr('Từ và mẫu câu trong cuộc này:') }} <span lang="ja">{{ cards.map(({ text }) => text).join('、') }}</span></p>
          <AddCards :cards="cards" />
        </section>
      </template>
      <button ref="onward" type="button" class="onward" @click="proceed">
        {{ state.phase === 'done' ? tr('Chào tạm biệt') : state.picked?.fit === 2 ? tr('Nói tiếp') : tr('Thử câu khác') }} <kbd>E</kbd>
      </button>
    </template>
  </section>
</template>

<style scoped>
.talk { overflow-y:auto; overscroll-behavior:contain; padding:14px 20px 18px; border-radius:22px; background:#fffcf6f5; color:#2a2340; box-shadow:0 14px 40px #1a123f4d; outline:0 }
header { display:flex; align-items:center; gap:10px; margin-bottom:4px; line-height:1.9 }
header b { color:#b7282e; font-size:18px; white-space:nowrap }
.role { overflow:hidden; color:#665d78; font-size:14px; text-overflow:ellipsis; white-space:nowrap }
.level { padding:1px 9px; border-radius:20px; background:#14705f; color:white; font-size:13px; font-weight:700 }
p { margin:0 }
button { border:1.5px solid #ddd0c0; border-radius:14px; background:white; color:inherit; min-height:44px; touch-action:manipulation }
button:focus-visible { outline:3px solid #137876; outline-offset:2px }
.leave { flex:none; margin-left:auto; padding:0 6px; border:0; background:none; color:#665d78; text-decoration:underline }
.cards { margin:12px 0 0 }
.cards p { margin-bottom:6px; font-size:15px; line-height:1.5 }
.said { font-size:clamp(18px,2vw,23px); font-weight:700; line-height:1.9 }
.hidden { padding:7px 0 7px 30px; color:#665d78; background:radial-gradient(circle at 11px 50%,#b7282e 0 5px,#0000 5.5px) }
.speaking { animation:listen 1s infinite alternate }
@keyframes listen { to { background:radial-gradient(circle at 11px 50%,#b7282e 0 8px,#0000 8.5px) } }
.meaning { color:#665d78 }
.aids { display:flex; flex-wrap:wrap; gap:8px; margin:6px 0 10px }
.aids button { padding:0 14px; border-radius:22px; font-size:14px }
.aids [aria-pressed=true] { border-color:#14705f; background:#def5ec; color:#0d5a4b }
.ask { margin:6px 0 8px; font-weight:700 }
.choices, .keep { display:grid; gap:8px; margin:0; padding:0; list-style:none }
.choices button { display:flex; align-items:center; gap:12px; width:100%; padding:5px 14px; font-size:clamp(16px,1.6vw,18px); line-height:1.8; text-align:left }
.choices i { flex:none; display:grid; place-items:center; width:26px; height:26px; border-radius:50%; background:#f3e8dc; font-size:14px; font-style:normal; font-weight:700; line-height:1 }
.choices button:disabled { opacity:.45; cursor:default; text-decoration:line-through }
.verdict { padding:10px 16px; border-radius:16px; line-height:1.6 }
.mine { font-size:17px; line-height:1.9 }
.mine small { margin-left:6px; color:#5b5270; font-size:14px }
.fit-0 { background:#ffe1de }
.fit-1 { background:#fff0c9 }
.fit-2 { background:#dcf4ea }
.keep { margin-top:8px }
.keep li { padding:5px 16px; border-radius:14px; background:#f6eddf; font-weight:700; line-height:1.9 }
.keep span:last-child { margin-left:12px; color:#5b5270; font-size:14px; font-weight:400 }
.onward { margin-top:12px; padding:0 26px; border-color:#b7282e; background:#b7282e; color:white; font-weight:700 }
kbd { margin-left:4px; padding:1px 6px; border:1px solid currentColor; border-radius:6px; font:600 11px/1.4 Nunito,sans-serif; opacity:.6 }
@media(hover:hover) { .choices button:enabled:hover { border-color:#b7282e; background:#fff4f2 } }
@media(hover:none) { kbd { display:none } }
@media(max-width:600px), (max-height:560px) {
  .talk { padding:8px 14px 12px; border-radius:18px }
  header { gap:8px }
  .aids { margin:2px 0 6px }
  .choices { gap:6px }
  .choices button { gap:8px; padding:2px 10px }
}
</style>
