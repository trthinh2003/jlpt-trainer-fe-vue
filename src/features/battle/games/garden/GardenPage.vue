<script setup lang="ts">
import LanguageSettings from '@/shared/components/LanguageSettings.vue'
import { tr } from '@/shared/i18n'
import { computed, nextTick, onUnmounted, ref, useTemplateRef } from 'vue'
import HeroPicker from '@/features/characters/HeroPicker.vue'
import SoundButtons from '@/shared/audio/SoundButtons.vue'
import { useGameSound } from '@/shared/audio/useGameSound'
import { useAvatar } from '@/features/characters/avatars'
import BattleModes from '../../shared/BattleModes.vue'
import BattleQuestion from '../../shared/BattleQuestion.vue'
import BattleSetup from '../../shared/BattleSetup.vue'
import ResultPoster from '../../poster/ResultPoster.vue'
import FullscreenButton from '@/shared/components/FullscreenButton.vue'
import ToolButton from '@/shared/components/ToolButton.vue'
import { enterOnTouch, useFullscreen } from '@/shared/fullscreen'
import { bedSize } from './garden'
import GardenStage from './GardenStage.vue'
import GardenSummary from './GardenSummary.vue'
import { useGarden } from './useGarden'
import WordCard from './WordCard.vue'

const { avatar, hero, look } = useAvatar()
const { level, state, busy, error, sow, answer, next, leave } = useGarden()
const sound = useGameSound('garden')
const { full } = useFullscreen()
const reduced = ref(false)
const onward = useTemplateRef('onward')
const playing = computed(() => state.value?.phase === 'asking' || state.value?.phase === 'told')
const outfit = computed(() => [hero.value, look.value.cut, look.value.fabric, look.value.print, look.value.pin].join())
const current = computed(() => state.value?.bed[state.value.current])
const bloomed = computed(() => state.value?.bed.filter(plant => plant.bloomed).length ?? 0)
const recalled = computed(() => state.value?.bed.filter(plant => !plant.slips).length ?? 0)
const photograph = async (won: boolean) => (await import('../../poster/photograph')).photographHero(hero.value, look.value, won)
const question = computed(() => state.value?.phase === 'asking' && current.value
  ? { id: `${state.value.current}-${current.value.slips}`, prompt: current.value.word, choices: state.value.choices } : null)
const caption = computed(() => {
  const now = state.value
  if (!now) return tr('Vườn từ vựng')
  if (now.phase === 'done') return tr('Cả vườn đã nở hoa!')
  if (now.phase === 'asking') return current.value?.slips ? tr('Thử lại nhé, từ này nghĩa là gì?') : tr('Từ này nghĩa là gì?')
  return now.last?.right ? tr('Đúng rồi, hoa nở!') : tr('Chưa đúng, xem lại nhé')
})

async function start() {
  enterOnTouch()
  sound.wake()
  if (!await sow()) return
  sound.play('start')
  sound.begin()
}
async function choose(_: unknown, choice: string) {
  if (!answer(choice)) return
  sound.play(state.value?.last?.right ? 'hit' : 'miss')
  await nextTick()
  onward.value?.focus({ preventScroll: true })
}
function proceed() {
  if (!next() || state.value?.phase !== 'done') return
  sound.end()
  sound.play('won')
}
function keydown(event: KeyboardEvent) {
  if (!question.value || event.repeat || event.isComposing || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || !/^[1-4]$/.test(event.key)) return
  event.preventDefault()
  void choose(null, question.value.choices[Number(event.key) - 1])
}
window.addEventListener('keydown', keydown)
onUnmounted(() => {
  window.removeEventListener('keydown', keydown)
})
</script>

<template>
  <main class="battle garden" :class="{ reduced, full, playing }">
    <header>
      <RouterLink :to="{ name:'vocabs' }">{{ tr('← Kho từ vựng') }}</RouterLink>
      <strong>{{ tr('Vườn từ vựng') }}</strong>
      <div class="controls">
        <SoundButtons :sound="sound" />
        <ToolButton icon="calm" text :label="tr('Giảm động')" :pressed="reduced" @click="reduced=!reduced" />
        <FullscreenButton />
      </div>
      <LanguageSettings v-if="!playing && !full" />
    </header>
    <div class="panel">
      <div class="hud">
        <b>{{ state ? tr('Hoa nở {0}/{1}', [bloomed, state.bed.length]) : tr('Mỗi luống {0} từ', [bedSize]) }}</b>
        <span v-if="state" class="beds" aria-hidden="true"><i v-for="(plant, i) in state.bed" :key="i" :class="{ on: plant.bloomed, now: playing && i === state.current }"></i></span>
      </div>
      <GardenStage :key="outfit" :hero="hero" :look="look" :state="state" :reduced="reduced" @poke="sound.play('tap')" />
      <div class="quiz">
        <div class="caption" role="status">{{ caption }}</div>
        <div v-if="error" role="alert">{{ error }}</div>
        <BattleQuestion v-if="question" :question="question" :disabled="false" @answer="choose" />
        <template v-else-if="playing && state && current">
          <p v-if="!state.last?.right" class="picked">{{ tr('Bạn chọn:') }} {{ state.last?.choice }}</p>
          <WordCard :word="current" />
          <button ref="onward" class="start" @click="proceed">{{ tr('Tiếp tục') }}</button>
        </template>
        <template v-else>
          <p v-if="!state">{{ tr('Trả lời đúng để tưới cho hoa nở. Từ sai sẽ quay lại sau, bạn cứ thong thả.') }}</p>
          <template v-else>
            <GardenSummary :bed="state.bed" />
            <ResultPoster scene="garden" :game="tr('Vườn từ vựng')" won :victory="tr('Cả vườn đã nở hoa!')" :photograph="photograph"
              :remembered="state.bed.map(plant => plant.word)"
              :stats="[{ label:tr('Hoa nở'), value:`${bloomed}/${state.bed.length}` }, { label:tr('Nhớ ngay'), value:`${recalled}/${state.bed.length}` }]" />
          </template>
          <HeroPicker v-model="avatar" />
          <BattleSetup v-model:level="level" :busy="busy" :label="state ? tr('Trồng luống mới') : tr('Bắt đầu trồng')" @start="start" @change="error=''">
            <p class="note">{{ level ? tr('Ưu tiên thẻ N{0} đến hạn, còn lại lấy từ kho. Chơi không đổi lịch ôn.', [level]) : tr('16 từ có sẵn · Không lưu kết quả') }}</p>
          </BattleSetup>
          <BattleModes class="modes" />
        </template>
        <button v-if="playing" class="leave" @click="leave">{{ tr('Nghỉ tay') }}</button>
      </div>
    </div>
  </main>
</template>

<style scoped src="../../shared/battle.css"></style>
<style scoped>
.garden .hud { background:#2f6b52; gap:12px }
.garden.playing, .garden.full { background:#2f6b52 }
.beds { display:flex; gap:7px }
i { width:14px; height:14px; border-radius:50%; background:#ffffff38; transition:background .3s }
.on { background:#ffb3cf }
.now { outline:2px solid #ffe49e; outline-offset:2px }
.note { font-size:14px; margin:4px auto }
.picked { color:#a22433; margin:4px auto }
.modes { margin-top:16px }
.quiz .start { display:block; margin-top:14px }
.playing .quiz .start { position:sticky; bottom:0; z-index:1; box-shadow:0 3px #e5d9c9,0 0 0 12px #fff8f2 }
.quiz .leave { display:block; margin:14px auto 0; min-height:44px; padding-inline:16px; box-shadow:none; background:none; border-color:transparent; color:#694e50; text-decoration:underline }
@media(max-height:540px) and (orientation:landscape) {
  .garden.playing .quiz .start { margin-top:8px }
  .garden.playing .quiz .leave { margin-top:4px }
}
</style>
