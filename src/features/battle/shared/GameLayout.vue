<script setup lang="ts">
import LanguageSettings from '@/shared/components/LanguageSettings.vue'
import { tr } from '@/shared/i18n'
import { computed } from 'vue'
import SoundButtons from '@/shared/audio/SoundButtons.vue'
import BattleHistory from './BattleHistory.vue'
import BattleModes from './BattleModes.vue'
import BattleQuestion from './BattleQuestion.vue'
import BattleSetup from './BattleSetup.vue'
import BattleSummary from './BattleSummary.vue'
import FullscreenButton from '@/shared/components/FullscreenButton.vue'
import GameClock from './GameClock.vue'
import ToolButton from '@/shared/components/ToolButton.vue'
import LimitPicker from './LimitPicker.vue'
import { answerStats, elapsed, remembered, type Phase } from './battle'
import { useFullscreen } from '@/shared/fullscreen'
import { clock } from './limit'
import type { useBattleGame } from './useBattleGame'
import type { PosterScene } from '../poster/poster'
import ResultPoster from '../poster/ResultPoster.vue'

const props = defineProps<{
  name: string
  game: ReturnType<typeof useBattleGame>
  titles: Record<Phase, string>
  hint: string
  rules: string
  chosen?: number | null
  poster: { scene: PosterScene; photograph: (won: boolean) => Promise<CanvasImageSource> }
}>()
const reduced = defineModel<boolean>('reduced', { required: true })
const emit = defineEmits<{ start: [existing?: string] }>()
const { state, level, dueOnly, battleId, busy, error, sound, answer, resync } = props.game
const { full } = useFullscreen()
const playing = computed(() => state.value.phase === 'playing')
const stats = computed(() => [...answerStats(state.value.answers), { get label() { return tr('Thời gian') }, value: clock(elapsed(state.value)) }])
</script>

<template>
  <main class="battle" :class="{ reduced, full, playing }">
    <header>
      <RouterLink :to="{ name:'vocabs' }">{{ tr('← Kho từ vựng') }}</RouterLink>
      <strong>{{ name }}</strong>
      <div class="controls">
        <SoundButtons :sound="sound" />
        <ToolButton icon="calm" text :label="tr('Giảm động')" :pressed="reduced" @click="reduced=!reduced" />
        <slot name="controls" />
        <FullscreenButton />
      </div>
      <LanguageSettings v-if="!playing && !full" />
    </header>
    <div class="panel">
      <div class="hud">
        <slot name="hud" />
        <GameClock :seconds="state.seconds" />
      </div>
      <slot name="stage" />
      <div class="quiz">
        <div class="caption" role="status">{{ titles[state.phase] }} <b v-if="state.combo">🔥 Combo ×{{ state.combo }}</b></div>
        <p aria-live="polite" aria-atomic="true" v-if="state.question || state.phase==='ready'">
          {{ hint }}
          <slot name="hint" />
          <span v-if="state.question" class="sr" lang="ja">{{ state.question.prompt }}</span>
        </p>
        <div v-if="error" role="alert">
          {{ error }}
          <button v-if="state.question" @click="resync">{{ tr('Đồng bộ lại') }}</button>
        </div>
        <BattleQuestion v-if="state.question" :disabled="busy || !!error" :question="state.question" :chosen="chosen" @answer="answer" />
        <template v-else>
          <p v-if="state.phase==='ready'">{{ rules }}</p>
          <template v-else>
            <BattleSummary :key="battleId" :answers="state.answers" :stats="stats" />
            <ResultPoster :key="battleId" v-bind="poster" :game="name" :won="state.phase==='won'" :victory="titles.won"
              :remembered="remembered(state.answers)" :stats="stats" />
          </template>
          <slot name="picker" />
          <LimitPicker :busy="busy" :note="tr('Hết giờ thì dừng lượt chơi.')" />
          <BattleSetup v-model:level="level" v-model:due-only="dueOnly" :busy="busy"
            :label="state.phase==='ready' ? tr('Bắt đầu') : tr('Chơi lại')" @start="emit('start')" @change="error=''" />
          <BattleModes class="modes" />
        </template>
      </div>
    </div>
    <BattleHistory v-if="!playing" :key="state.phase" :disabled="busy" @open="id => emit('start', id)" />
  </main>
</template>

<style scoped src="./battle.css"></style>
<style scoped>
.modes { margin-top:16px }
</style>
