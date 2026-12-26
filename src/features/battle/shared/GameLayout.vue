<script setup lang="ts">
import { computed } from 'vue'
import BattleHistory from './BattleHistory.vue'
import BattleModes from './BattleModes.vue'
import BattleQuestion from './BattleQuestion.vue'
import BattleSetup from './BattleSetup.vue'
import BattleSummary from './BattleSummary.vue'
import FullscreenButton from './FullscreenButton.vue'
import { summarize, type Phase } from './battle'
import { useFullscreen } from './fullscreen'
import type { useBattleGame } from './useBattleGame'
import type { PosterScene } from '../poster/poster'
import ResultPoster from '../poster/ResultPoster.vue'

const props = defineProps<{
  name: string
  game: ReturnType<typeof useBattleGame>
  titles: Record<Phase, string>
  hint: string
  rules: string
  poster: { scene: PosterScene; photograph: (won: boolean) => Promise<CanvasImageSource> }
}>()
const reduced = defineModel<boolean>('reduced', { required: true })
const emit = defineEmits<{ start: [existing?: string] }>()
const { state, level, dueOnly, battleId, busy, error, sound, answer, resync } = props.game
const { full } = useFullscreen()
const playing = computed(() => state.value.phase === 'playing')
const remembered = computed(() => [...new Set(state.value.answers.filter(answer => answer.right).map(answer => answer.prompt))])
const stats = computed(() => {
  const { correct, total, best } = summarize(state.value.answers)
  return [
    { label: 'Đúng', value: `${correct}/${total}` },
    { label: 'Chuỗi tốt nhất', value: String(best) },
    { label: 'Thời gian', value: `${60 - state.value.seconds}s` },
  ]
})
</script>

<template>
  <main class="battle" :class="{ reduced, full, playing }">
    <header>
      <RouterLink :to="{ name:'vocabs' }">← Kho từ vựng</RouterLink>
      <strong>{{ name }}</strong>
      <div class="controls">
        <button aria-label="Âm thanh" :aria-pressed="sound.enabled.value" @click="sound.toggle">
          {{ sound.enabled.value ? 'Âm bật' : 'Âm tắt' }}
        </button>
        <button :aria-pressed="reduced" @click="reduced=!reduced">Giảm động</button>
        <slot name="controls" />
        <FullscreenButton />
      </div>
    </header>
    <div class="panel">
      <div class="hud">
        <slot name="hud" />
        <b>{{ state.seconds }}s</b>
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
          <button v-if="state.question" @click="resync">Đồng bộ lại</button>
        </div>
        <BattleQuestion v-if="state.question" :disabled="busy || !!error" :question="state.question" @answer="answer" />
        <template v-else>
          <p v-if="state.phase==='ready'">{{ rules }}</p>
          <template v-else>
            <BattleSummary :key="battleId" :answers="state.answers" :seconds="60-state.seconds" />
            <ResultPoster :key="battleId" v-bind="poster" :game="name" :won="state.phase==='won'" :victory="titles.won"
              :remembered="remembered" :stats="stats" />
          </template>
          <slot name="picker" />
          <BattleSetup v-model:level="level" v-model:due-only="dueOnly" :busy="busy"
            :label="state.phase==='ready' ? 'Bắt đầu' : 'Chơi lại'" @start="emit('start')" @change="error=''" />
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
