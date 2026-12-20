<script setup lang="ts">
import { computed, onUnmounted, ref, shallowRef } from 'vue'
import { useBattleSound } from '../logic/sound'
import BattleSummary from '../components/BattleSummary.vue'
import { useBattleSession } from '../logic/useBattleSession'
import BattleHistory from '../components/BattleHistory.vue'
import { createMotion, type Strike } from '../logic/motion'
import BattleQuestion from '../components/BattleQuestion.vue'
import BattleStage from '../components/BattleStage.vue'

const hero = ref('Hina')
const sound = useBattleSound()
const reduced = ref(false)
const session = useBattleSession()
const { state, level, dueOnly, battleId, busy, error } = session
const titles = computed(() => ({
  ready: 'Đấu từ vựng', playing: 'Chọn nghĩa đúng', won: hero.value + ' thắng!',
  lost: 'Yuki thắng!', timeout: 'Hết giờ!',
  completed: 'Đã hết thẻ trong lượt này!',
}))
const hint = computed(() => {
  const last = state.value.last
  if (!last) return 'Trả lời đúng để ' + hero.value + ' ra đòn. Đúng liên tiếp 3 câu để đánh mạnh!'
  const feedback = last.right ? (last.special ? 'Liên kích!' : 'Đúng!') : 'Sai rồi!'
  return feedback + '  ' + last.prompt + ' · ' + last.meaning
})
const strike = shallowRef<Strike | null>(null)
const forward = ref(false)
const bloom = ref(0)
const motion = createMotion((hit, advance) => {
  strike.value = hit
  forward.value = advance
  if (advance && hit?.special) bloom.value = hit.serial
})
let timer: number | undefined

function stop() {
  window.clearInterval(timer)
  motion.clear()
  bloom.value = 0
  document.removeEventListener('visibilitychange', refresh)
  window.removeEventListener('keydown', keydown)
}
onUnmounted(() => {
  stop()
  sound.dispose()
})

function keydown(event: KeyboardEvent) {
  const question = state.value.question
  if (!question || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
    event.shiftKey || document.hidden || event.defaultPrevented) return
  if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
  if (!/^[1-4]$/.test(event.key) || event.repeat) return
  event.preventDefault()
  answer(question.id, question.choices[Number(event.key) - 1])
}

async function refresh() {
  const pending = session.tick()
  if (pending) await pending
  if (state.value.phase !== 'playing') {
    stop()
    if (state.value.phase === 'timeout') sound.play('timeout')
  }
  if (document.hidden) {
    sound.silence()
    motion.clear()
    bloom.value = 0
  }
}

async function start(existing?: string) {
  if (busy.value || !await session.start(existing)) return
  stop()
  if (state.value.phase !== 'playing') return
  sound.play('start')
  window.addEventListener('keydown', keydown)
  timer = window.setInterval(refresh, 150)
  document.addEventListener('visibilitychange', refresh)
}

async function answer(id: number | string, choice: string) {
  if (busy.value || error.value) return
  if (!await session.submit(id, choice)) return refresh()
  const next = state.value
  if (next.phase === 'timeout') return refresh()
  if (next.phase === 'won' || next.phase === 'lost' || next.phase === 'completed') {
    window.clearInterval(timer)
    window.removeEventListener('keydown', keydown)
    sound.play(next.phase === 'completed' ? 'combo' : next.phase)
  } else {
    sound.play(next.last?.special ? 'combo' : next.last?.right ? 'hit' : 'miss')
  }
  if (next.last) motion.strike(next.last.right, next.last.special)
}
</script>

<template>
  <main class="battle" :class="{ reduced }">
    <header>
      <RouterLink :to="{ name:'vocabs' }">← Kho từ vựng</RouterLink>
      <strong>Kotoba Battle</strong>
      <div class="controls">
        <button aria-label="Âm thanh" :aria-pressed="sound.enabled.value" @click="sound.toggle">
          {{ sound.enabled.value ? 'Âm bật' : 'Âm tắt' }}
        </button>
        <button :aria-pressed="reduced" @click="reduced=!reduced">Giảm động</button>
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
      <BattleStage :hero="hero" :phase="state.phase" :strike="strike" :forward="forward" :bloom="bloom" />
      <div class="quiz">
        <div class="caption" role="status">{{ titles[state.phase] }} <b v-if="state.combo">🔥 Combo ×{{ state.combo }}</b></div>
        <p aria-live="polite" aria-atomic="true" v-if="state.question || state.phase==='ready'">
          {{ hint }} <span v-if="state.question" class="sr" lang="ja">{{ state.question.prompt }}</span>
        </p>
        <div v-if="error" role="alert">
          {{ error }}
          <button v-if="state.question" @click="session.reload().then(refresh)">Đồng bộ lại</button>
        </div>
        <BattleQuestion v-if="state.question" :disabled="busy || !!error"
          :question="state.question" @answer="answer" />
        <template v-else>
          <div v-if="state.phase==='ready'" class="heroes" role="group" aria-label="Chọn nhân vật">
            <button v-for="name in ['Hina','Mikan']" :key="name" :aria-pressed="hero===name"
              @click="hero=name">{{ name }}</button>
          </div>
          <p v-if="state.phase==='ready'">Mỗi trận tối đa 60 giây. Mỗi lần sai, Yuki sẽ phản công.</p>
          <BattleSummary v-else :key="battleId" :answers="state.answers" :seconds="60-state.seconds" />
          <div class="levels" role="group" aria-label="Chọn cấp từ vựng">
            <button v-for="n in [5,4,3,0]" :key="n" :disabled="busy" :aria-pressed="level===n"
              @click="level=n; error=''; if (!n) dueOnly=false">{{ n ? 'N'+n : 'Mẫu' }}</button>
          </div>
          <label v-if="level" class="due">
            <input v-model="dueOnly" type="checkbox" :disabled="busy" @change="error=''">
            Chỉ đấu bằng thẻ đến hạn
          </label>
          <small v-if="dueOnly">Tối đa 14 thẻ từ vựng N{{ level }}. Chơi không thay đổi lịch ôn.</small>
          <small v-else>{{ level ? 'Lấy từ trong kho và lưu kết quả cá nhân' : '16 từ có sẵn · Không lưu kết quả' }}</small>
          <button class="start" :disabled="busy" @click="start()">{{ busy ? 'Đang tải…' : state.phase==='ready' ? 'Bắt đầu' : 'Chơi lại' }}</button>
          <p><RouterLink :to="{ name:'duel' }">Đấu bạn bè · Tạo hoặc nhập mã phòng →</RouterLink></p>
        </template>
      </div>
    </div>
    <BattleHistory v-if="state.phase!=='playing'" :key="state.phase" :disabled="busy" @open="start" />
  </main>
</template>

<style scoped src="./battle.css"></style>
