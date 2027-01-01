<script setup lang="ts">
import LanguageSettings from '@/shared/components/LanguageSettings.vue'
import { tr } from '@/shared/i18n'
import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { newId } from '@/shared/uuid'
import BattleArena from './BattleArena.vue'
import MoveStudio from './MoveStudio.vue'
import HeroPicker from '@/features/characters/HeroPicker.vue'
import SoundButtons from '@/shared/audio/SoundButtons.vue'
import { useGameSound } from '@/shared/audio/useGameSound'
import { useAvatar } from '@/features/characters/avatars'
import ResultPoster from '../../poster/ResultPoster.vue'
import BattleModes from '../../shared/BattleModes.vue'
import BattleQuestion from '../../shared/BattleQuestion.vue'
import BattleSummary from '../../shared/BattleSummary.vue'
import FullscreenButton from '@/shared/components/FullscreenButton.vue'
import ToolButton from '@/shared/components/ToolButton.vue'
import GameClock from '../../shared/GameClock.vue'
import LimitPicker from '../../shared/LimitPicker.vue'
import { clock, useLimit } from '../../shared/limit'
import { useDuel } from './useDuel'
import { enterOnTouch, useFullscreen } from '@/shared/fullscreen'
import { createMotion, type Strike } from './strikes'
import { answerStats, remembered } from '../../shared/battle'
import { useStage } from '@/shared/engine/stage'

const { room, busy, done, seconds, delayed, problem, act, reset } = useDuel()
const { avatar, hero, look } = useAvatar()
const { flat, broken } = useStage()
const level = ref(5)
const limit = useLimit()
const code = ref('')
const { full } = useFullscreen()
const reduced = ref(false)
const strike = shallowRef<Strike | null>(null)
const forward = ref(false)
const sound = useGameSound('versus')
const motion = createMotion((hit, advance) => {
  strike.value = hit
  forward.value = advance
})
const phase = computed(() => {
  const p = room.value?.phase
  return p === 'won' || p === 'lost' || p === 'playing' ? p : 'ready'
})
const playing = computed(() => !!room.value?.question)
const answers = computed(() => room.value?.answers ?? [])
const stats = computed(() => [...answerStats(answers.value), { get label() { return tr('HP còn lại') }, value: String(room.value?.health[0] ?? 0) }])
const photograph = async (won: boolean) => (await import('../../poster/photograph')).photographHero(hero.value, look.value, won)
const titles = {
  get waiting() { return tr('Phòng chờ') }, get countdown() { return tr('Chuẩn bị!') }, get playing() { return tr('Chọn nghĩa đúng') },
  get won() { return tr('Bạn thắng!') }, get lost() { return tr('Bạn thua rồi!') }, get draw() { return tr('Hòa!') }, get cancelled() { return tr('Phòng đã đóng') },
}
watch(room, (next, prev) => {
  if (next?.phase === 'playing') {
    if (prev?.phase !== 'playing') sound.play('start')
    sound.begin()
  } else sound.end()
  if (!next || !prev) return motion.clear()
  if (prev.phase === 'playing' && (next.phase === 'won' || next.phase === 'lost')) sound.play(next.phase, .5)
  if (next.health[1] < prev.health[1]) {
    const special = next.combo > 0 && next.combo % 3 === 0
    motion.strike(true, special)
    sound.play(special ? 'combo' : 'hit')
  } else if (next.health[0] < prev.health[0]) {
    motion.strike(false, false)
    sound.play('miss')
  }
})

function answer(id: number | string, choice: string) {
  const q = room.value?.question
  if (q && q.id === id && seconds.value && !problem.value)
    void act('answer', { questionId: id, choiceId: q.choices.indexOf(choice), requestId: newId() })
}
function keydown(e: KeyboardEvent) {
  const q = room.value?.question
  if (!q || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey ||
    document.hidden || !/^[1-4]$/.test(e.key)) return
  answer(q.id, q.choices[Number(e.key) - 1])
}
window.addEventListener('keydown', keydown)
onUnmounted(() => {
  motion.clear()
  window.removeEventListener('keydown', keydown)
})
</script>

<template>
  <main class="battle" :class="{ reduced, full, playing }">
    <header>
      <RouterLink :to="{ name: 'battle' }">{{ tr('← Đấu đơn') }}</RouterLink>
      <strong>{{ tr('Đấu bạn bè') }}</strong>
      <div class="controls" @pointerdown="sound.wake">
        <SoundButtons :sound="sound" />
        <ToolButton icon="calm" text :label="tr('Giảm động')" :pressed="reduced" @click="reduced=!reduced" />
        <button v-if="!broken" :aria-label="tr('Sân đấu 3D')" :aria-pressed="!flat" @click="flat=!flat">3D</button>
        <FullscreenButton />
      </div>
      <LanguageSettings v-if="!playing && !full" />
    </header>
    <div class="panel">
      <div class="hud">
        <div v-for="(hp,i) in room?.health ?? [100,100]" :key="i">
          {{ i ? tr('Đối thủ') : tr('Bạn') }} · {{ hp }} HP
          <div class="track"><div :style="{width:hp+'%'}"></div></div>
        </div>
        <GameClock v-if="room" :seconds="seconds" />
        <b v-else>VS</b>
      </div>
      <BattleArena :hero="hero" :look="look" :phase="phase" :strike="strike" :forward="forward"
        :bloom="strike?.special ? strike.serial : 0" :combo="room?.combo" :reduced="reduced" />
      <div class="quiz">
        <div v-if="problem" role="alert">{{ problem }}</div>
        <template v-if="!room">
          <div class="caption">{{ tr('Thách đấu 1 đối 1') }}</div>
          <HeroPicker v-model="avatar" />
          <MoveStudio v-model="avatar" />
          <p>{{ tr('Cùng bộ từ, mỗi người một nhịp. Ai hết HP trước là thua.') }}</p>
          <div class="heroes">
            <button v-for="n in [5,4,3]" :key="n" :aria-pressed="level===n" @click="level=n">N{{ n }}</button>
          </div>
          <LimitPicker :busy="busy" :note="tr('Hết giờ, ai còn nhiều HP hơn sẽ thắng.')" />
          <button class="start" :disabled="busy" @click="sound.wake(); act('create',{level,limitSeconds:limit})">{{ tr('Tạo phòng N') }}{{ level }}</button>
          <form @submit.prevent="sound.wake(); act('join',{code:code.trim().toUpperCase()})">
            <label for="invite">{{ tr('Đã có mã mời?') }}</label>
            <input id="invite" v-model.trim="code" maxlength="6" placeholder="ABC234" autocomplete="off" />
            <button :disabled="busy || !/^[a-z2-9]{6}$/i.test(code)">{{ tr('Vào phòng') }}</button>
          </form>
          <BattleModes />
        </template>
        <template v-else>
          <div role="status" class="caption">{{ titles[room.phase] }}
            <b v-if="room.phase==='countdown'">{{ seconds }}</b>
            <b v-if="room.combo">🔥 ×{{ room.combo }}</b>
          </div>
          <template v-if="room.phase==='waiting'">
            <p>{{ tr('Gửi mã này cho bạn cùng chơi · N') }}{{ room.level }}</p>
            <strong class="code">{{ room.code }}</strong>
            <p>{{ room.limitSeconds ? tr('Mỗi trận tối đa {0}.', [clock(room.limitSeconds)]) : tr('Sinh tồn, không tính giờ') }}</p>
            <p>{{ !room.opponentJoined ? tr('Đang chờ bạn vào phòng…') : room.opponentReady ? tr('Đối thủ đã sẵn sàng!') : tr('Đối thủ đã vào phòng.') }}</p>
            <p class="rotate">{{ tr('Xoay ngang điện thoại để thấy sân rộng hơn.') }}</p>
            <button class="start" :disabled="busy || room.ready || !room.opponentJoined" @click="enterOnTouch(); act('ready')">
              {{ room.ready ? tr('Đã sẵn sàng') : tr('Sẵn sàng') }}
            </button>
          </template>
          <template v-if="room.question">
            <p role="status">{{ room.lastRight === null ? tr('Đúng 3 câu liên tiếp để đánh mạnh!') : room.lastRight ? tr('Đúng rồi!') : tr('Sai rồi! −20 HP') }}</p>
            <BattleQuestion :question="room.question" :disabled="busy || !seconds || !!problem" @answer="answer" />
          </template>
          <template v-if="done && answers.length">
            <BattleSummary :answers="answers" :stats="stats" />
            <ResultPoster scene="shrine" :game="tr('Đấu bạn bè')" :won="room.phase==='won'" :victory="titles.won"
              :photograph="photograph" :remembered="remembered(answers)" :stats="stats" />
          </template>
          <button v-if="done" class="start" :disabled="busy" @click="reset(); code=''">{{ tr('Về sảnh') }}</button>
          <template v-else>
            <p v-if="delayed">{{ tr('Đang đồng bộ qua API…') }}</p>
            <p v-if="room.phase!=='waiting'">N{{ room.level }} · {{ room.code }} {{ tr('· Mất kết nối 10 giây sẽ xử thua.') }}</p>
            <button class="leave" :disabled="busy" @click="act('leave')">
              {{ room.phase==='playing' ? tr('Nhận thua') : tr('Rời phòng') }}
            </button>
          </template>
        </template>
      </div>
    </div>
  </main>
</template>

<style scoped src="../../shared/battle.css"></style>
<style scoped>
form { margin:12px auto; display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:center }
input,.code { font:700 22px monospace; letter-spacing:3px; text-transform:uppercase; color:#115f58 }
input { width:132px; border:1px solid #799b96; border-radius:12px; min-height:50px; text-align:center }
.code { font-size:30px; user-select:all }
.quiz button { padding-inline:14px }
.quiz .leave { display:block; margin:10px auto 0; min-height:44px; box-shadow:none }
[role=alert] { color:#9b2638; padding:10px }
</style>
