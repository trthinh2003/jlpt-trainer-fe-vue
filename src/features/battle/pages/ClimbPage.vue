<script setup lang="ts">
import { computed, ref } from 'vue'
import BattleHistory from '../components/BattleHistory.vue'
import BattleModes from '../components/BattleModes.vue'
import BattleQuestion from '../components/BattleQuestion.vue'
import BattleSetup from '../components/BattleSetup.vue'
import BattleSummary from '../components/BattleSummary.vue'
import ClimbStage from '../components/ClimbStage.vue'
import FullscreenButton from '../components/FullscreenButton.vue'
import { hearts, heartsOf, rungOf, topRung } from '../logic/climb'
import { useFullscreen } from '../logic/fullscreen'
import { useBattleGame } from '../logic/useBattleGame'

const { full } = useFullscreen()
const reduced = ref(false)
const round = ref(0)
const { state, level, dueOnly, battleId, busy, error, sound, start, answer, resync } = useBattleGame({ turn() {}, clear() {} })
const rung = computed(() => rungOf(state.value.health))
const lives = computed(() => heartsOf(state.value.health))
const playing = computed(() => state.value.phase === 'playing')
const titles = {
  ready: 'Khỉ leo cây', playing: 'Chọn nghĩa đúng', won: 'Saru lên tới nhà cây rồi!',
  lost: 'Saru rơi xuống đất rồi!', timeout: 'Hết giờ!', completed: 'Đã hết thẻ trong lượt này!',
}
const hint = computed(() => {
  const last = state.value.last
  if (!last) return 'Trả lời đúng để Saru leo lên một nấc. Đúng liên tiếp 3 câu để nhảy hai nấc!'
  const feedback = last.right ? (last.special ? 'Nhảy hai nấc!' : 'Lên một nấc!') : 'Dừa rơi trúng đầu!'
  return feedback + '  ' + last.prompt + ' · ' + last.meaning
})
async function play(existing?: string) {
  if (await start(existing)) round.value++
}
</script>

<template>
  <main class="battle" :class="{ reduced, full, playing }">
    <header>
      <RouterLink :to="{ name:'vocabs' }">← Kho từ vựng</RouterLink>
      <strong>Khỉ leo cây</strong>
      <div class="controls">
        <button aria-label="Âm thanh" :aria-pressed="sound.enabled.value" @click="sound.toggle">
          {{ sound.enabled.value ? 'Âm bật' : 'Âm tắt' }}
        </button>
        <button :aria-pressed="reduced" @click="reduced=!reduced">Giảm động</button>
        <FullscreenButton />
      </div>
    </header>
    <div class="panel">
      <div class="hud">
        <div>Nấc {{ rung }}/{{ topRung }}<div class="track"><div :style="{width:rung/topRung*100+'%'}"></div></div></div>
        <div role="img" :aria-label="'Còn ' + lives + ' tim'" class="hearts">
          <span v-for="n in hearts" :key="n" :class="{ gone: n > lives }">♥</span>
        </div>
        <b>{{ state.seconds }}s</b>
      </div>
      <ClimbStage :health="state.health" :phase="state.phase" :turns="state.answers.length" :round="round" :reduced="reduced" />
      <div class="quiz">
        <div class="caption" role="status">{{ titles[state.phase] }} <b v-if="state.combo">🔥 Combo ×{{ state.combo }}</b></div>
        <p aria-live="polite" aria-atomic="true" v-if="state.question || state.phase==='ready'">
          {{ hint }} <span v-if="state.question" class="sr" lang="ja">{{ state.question.prompt }}</span>
        </p>
        <div v-if="error" role="alert">
          {{ error }}
          <button v-if="state.question" @click="resync">Đồng bộ lại</button>
        </div>
        <BattleQuestion v-if="state.question" :disabled="busy || !!error" :question="state.question" @answer="answer" />
        <template v-else>
          <p v-if="state.phase==='ready'">Có 60 giây và {{ hearts }} trái tim. Mỗi lần sai mất một tim.</p>
          <BattleSummary v-else :key="battleId" :answers="state.answers" :seconds="60-state.seconds" />
          <BattleSetup v-model:level="level" v-model:due-only="dueOnly" :busy="busy"
            :label="state.phase==='ready' ? 'Bắt đầu' : 'Chơi lại'" @start="play()" @change="error=''" />
          <BattleModes />
        </template>
      </div>
    </div>
    <BattleHistory v-if="!playing" :key="state.phase" :disabled="busy" @open="play" />
  </main>
</template>

<style scoped src="./battle.css"></style>
<style scoped>
.hearts { font-size:clamp(20px,5vw,26px); line-height:1; color:#ff6f91; letter-spacing:2px }
.hearts .gone { color:#ffffff38 }
.quiz nav { margin-top:16px }
</style>
