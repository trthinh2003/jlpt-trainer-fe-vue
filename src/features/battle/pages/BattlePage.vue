<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import BattleArena from '../components/BattleArena.vue'
import BattleHistory from '../components/BattleHistory.vue'
import BattleModes from '../components/BattleModes.vue'
import BattleQuestion from '../components/BattleQuestion.vue'
import BattleSetup from '../components/BattleSetup.vue'
import BattleSummary from '../components/BattleSummary.vue'
import FullscreenButton from '../components/FullscreenButton.vue'
import HeroPicker from '../components/characters/HeroPicker.vue'
import { useAvatar } from '../logic/avatars'
import { useFullscreen } from '../logic/fullscreen'
import { createMotion, type Strike } from '../logic/motion'
import { useStage } from '../logic/stage'
import { useBattleGame } from '../logic/useBattleGame'

const { avatar, hero, look } = useAvatar()
const { flat, broken } = useStage()
const { full } = useFullscreen()
const reduced = ref(false)
const strike = shallowRef<Strike | null>(null)
const forward = ref(false)
const bloom = ref(0)
const motion = createMotion((hit, advance) => {
  strike.value = hit
  forward.value = advance
  if (advance && hit?.special) bloom.value = hit.serial
})
const { state, level, dueOnly, battleId, busy, error, sound, start, answer, resync } = useBattleGame({
  turn: last => motion.strike(last.right, last.special),
  clear() {
    motion.clear()
    bloom.value = 0
  },
})
const playing = computed(() => state.value.phase === 'playing')
const titles = {
  ready: 'Đấu từ vựng', playing: 'Chọn nghĩa đúng', won: 'Bạn thắng!',
  lost: 'Yuki thắng!', timeout: 'Hết giờ!', completed: 'Đã hết thẻ trong lượt này!',
}
const hint = computed(() => {
  const last = state.value.last
  if (!last) return 'Trả lời đúng để ' + hero.value + ' ra đòn. Đúng liên tiếp 3 câu để đánh mạnh!'
  const feedback = last.right ? (last.special ? 'Liên kích!' : 'Đúng!') : 'Sai rồi!'
  return feedback + '  ' + last.prompt + ' · ' + last.meaning
})
</script>

<template>
  <main class="battle" :class="{ reduced, full, playing }">
    <header>
      <RouterLink :to="{ name:'vocabs' }">← Kho từ vựng</RouterLink>
      <strong>Kotoba Battle</strong>
      <div class="controls">
        <button aria-label="Âm thanh" :aria-pressed="sound.enabled.value" @click="sound.toggle">
          {{ sound.enabled.value ? 'Âm bật' : 'Âm tắt' }}
        </button>
        <button :aria-pressed="reduced" @click="reduced=!reduced">Giảm động</button>
        <button v-if="!broken" aria-label="Sân đấu 3D" :aria-pressed="!flat" @click="flat=!flat">3D</button>
        <FullscreenButton />
      </div>
    </header>
    <div class="panel">
      <div class="hud">
        <div v-for="(hp,i) in state.health" :key="i">
          {{ i ? 'Yuki' : hero }} · {{ hp }} HP
          <div class="track"><div :style="{width:hp+'%'}"></div></div>
        </div>
        <b>{{ state.seconds }}s</b>
      </div>
      <BattleArena :hero="hero" :look="look" :phase="state.phase" :strike="strike" :forward="forward" :bloom="bloom" :reduced="reduced" />
      <div class="quiz">
        <div class="caption" role="status">{{ titles[state.phase] }} <b v-if="state.combo">🔥 Combo ×{{ state.combo }}</b></div>
        <p aria-live="polite" aria-atomic="true" v-if="state.question || state.phase==='ready'">
          {{ hint }} <span v-if="state.question" class="sr" lang="ja">{{ state.question.prompt }}</span>
        </p>
        <div v-if="error" role="alert">
          {{ error }}
          <button v-if="state.question" @click="resync">Đồng bộ lại</button>
        </div>
        <BattleQuestion v-if="state.question" :disabled="busy || !!error"
          :question="state.question" @answer="answer" />
        <template v-else>
          <p v-if="state.phase==='ready'">Mỗi trận tối đa 60 giây. Mỗi lần sai, Yuki sẽ phản công.</p>
          <BattleSummary v-else :key="battleId" :answers="state.answers" :seconds="60-state.seconds" />
          <HeroPicker v-model="avatar" />
          <BattleSetup v-model:level="level" v-model:due-only="dueOnly" :busy="busy"
            :label="state.phase==='ready' ? 'Bắt đầu' : 'Chơi lại'" @start="start()" @change="error=''" />
          <BattleModes class="modes" />
        </template>
      </div>
    </div>
    <BattleHistory v-if="!playing" :key="state.phase" :disabled="busy" @open="start" />
  </main>
</template>

<style scoped src="./battle.css"></style>
<style scoped>
.modes { margin-top:16px }
</style>
