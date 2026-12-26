<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import BattleArena from '../components/BattleArena.vue'
import BattleHistory from '../components/BattleHistory.vue'
import BattleModes from '../components/BattleModes.vue'
import BattleQuestion from '../components/BattleQuestion.vue'
import BattleSetup from '../components/BattleSetup.vue'
import BattleSummary from '../components/BattleSummary.vue'
import FullscreenButton from '../components/FullscreenButton.vue'
import LanternStage from '../components/LanternStage.vue'
import { rungOf, topRung } from '../logic/climb'
import HeroPicker from '../components/characters/HeroPicker.vue'
import { useAvatar } from '../logic/avatars'
import { useFullscreen } from '../logic/fullscreen'
import { createMotion, type Strike } from '../logic/motion'
import { useStage } from '../logic/stage'
import { useBattleGame } from '../logic/useBattleGame'

const props = defineProps<{ festival?: boolean }>()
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
  turn(last) {
    if (!props.festival) motion.strike(last.right, last.special)
  },
  clear() {
    motion.clear()
    bloom.value = 0
  },
})
const playing = computed(() => state.value.phase === 'playing')
const titles = computed(() => ({
  ready: props.festival ? 'Lễ hội đèn lồng' : 'Đấu từ vựng', playing: props.festival ? 'Tìm đèn đúng nghĩa' : 'Chọn nghĩa đúng', won: props.festival ? 'Sáng cả lễ hội!' : 'Bạn thắng!',
  lost: props.festival ? 'Hết lượt rồi!' : 'Yuki thắng!', timeout: 'Hết giờ!', completed: 'Đã hết thẻ trong lượt này!',
}))
const hint = computed(() => {
  const last = state.value.last
  if (!last && props.festival) return 'Chạm đèn theo số đáp án.'
  if (!last) return 'Trả lời đúng để ' + hero.value + ' ra đòn. Đúng liên tiếp 3 câu để đánh mạnh!'
  const feedback = last.right ? (last.special ? (props.festival ? 'Hai đèn!' : 'Liên kích!') : 'Đúng!') : 'Sai rồi!'
  return feedback + '  ' + last.prompt + ' · ' + last.meaning
})
</script>

<template>
  <main class="battle" :class="{ reduced, full, playing, festival }">
    <header>
      <RouterLink :to="{ name:'vocabs' }">← Kho từ vựng</RouterLink>
      <strong>{{ festival ? 'Lễ hội đèn lồng' : 'Kotoba Battle' }}</strong>
      <div class="controls">
        <button aria-label="Âm thanh" :aria-pressed="sound.enabled.value" @click="sound.toggle">
          {{ sound.enabled.value ? 'Âm bật' : 'Âm tắt' }}
        </button>
        <button :aria-pressed="reduced" @click="reduced=!reduced">Giảm động</button>
        <button v-if="!festival && !broken" aria-label="Sân đấu 3D" :aria-pressed="!flat" @click="flat=!flat">3D</button>
        <FullscreenButton />
      </div>
    </header>
    <div class="panel">
      <div class="hud">
        <div v-for="(hp,i) in state.health" :key="i">
          <template v-if="festival && i">Đèn {{ rungOf(state.health) }}/{{ topRung }}</template>
          <template v-else>{{ i ? 'Yuki' : hero }} · {{ hp }} HP</template>
          <div class="track"><div :style="{width:(festival && i ? 100-hp : hp)+'%'}"></div></div>
        </div>
        <b>{{ state.seconds }}s</b>
      </div>
      <LanternStage v-if="festival" :key="[hero,look.cut,look.fabric,look.print,look.pin].join()" :hero="hero" :look="look" :question="state.question" :last="state.last"
        :phase="state.phase" :disabled="busy || !!error" :reduced="reduced" @answer="answer" />
      <BattleArena v-else :hero="hero" :look="look" :phase="state.phase" :strike="strike" :forward="forward" :bloom="bloom" :reduced="reduced" />
      <div class="quiz">
        <div class="caption" role="status">{{ titles[state.phase] }} <b v-if="state.combo">🔥 Combo ×{{ state.combo }}</b></div>
        <p aria-live="polite" aria-atomic="true" v-if="state.question || state.phase==='ready'">
          {{ hint }}
          <span v-if="festival && !state.last && !reduced" class="keys"> Dùng WASD hoặc phím mũi tên để di chuyển.</span>
          <span v-if="state.question" class="sr" lang="ja">{{ state.question.prompt }}</span>
        </p>
        <div v-if="error" role="alert">
          {{ error }}
          <button v-if="state.question" @click="resync">Đồng bộ lại</button>
        </div>
        <BattleQuestion v-if="state.question" :disabled="busy || !!error"
          :question="state.question" @answer="answer" />
        <template v-else>
          <p v-if="state.phase==='ready'">{{ festival ? 'Thắp 10 đèn trong 60 giây. Đúng 3 câu liên tiếp được 2 đèn, sai mất 20 HP.' : 'Mỗi trận tối đa 60 giây. Mỗi lần sai, Yuki sẽ phản công.' }}</p>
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
@media (pointer:coarse), (prefers-reduced-motion:reduce) {
  .keys { display:none }
}
.festival.playing :deep(.options kbd) { display:inline-block; background:#ffda89; color:#302643 }
@media(max-width:480px), (max-height:540px) {
  .festival.playing .quiz { padding:6px 8px }
  .festival.playing .quiz p { margin:3px auto; font-size:13px; line-height:1.2 }
  .festival.playing :deep(h1) { font-size:clamp(25px,6vh,34px); margin:2px 0 6px }
  .festival.playing :deep(.options) { gap:6px }
  .festival.playing :deep(.options button) { gap:4px; padding:4px; font-size:13px; line-height:1.2; text-align:left }
  .festival.playing :deep(.options kbd) { padding:2px 4px }
}
@media(max-width:480px) and (orientation:portrait) {
  .festival.playing .panel { grid-template-rows:auto minmax(0,1fr) fit-content(62%) }
}
</style>
