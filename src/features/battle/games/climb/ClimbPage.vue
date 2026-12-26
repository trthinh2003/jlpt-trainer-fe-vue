<script setup lang="ts">
import { computed, ref } from 'vue'
import { stepOf, topStep } from '../../shared/battle'
import GameLayout from '../../shared/GameLayout.vue'
import { useBattleGame } from '../../shared/useBattleGame'
import { hearts, heartsOf } from './climb'
import ClimbStage from './ClimbStage.vue'

const reduced = ref(false)
const round = ref(0)
const game = useBattleGame({ turn() {}, clear() {} })
const { state, start } = game
const poster = { scene: 'jungle' as const, photograph: async (won: boolean) => (await import('./photographMonkey')).photographMonkey(won) }
const rung = computed(() => stepOf(state.value.health))
const lives = computed(() => heartsOf(state.value.health))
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
  <GameLayout v-model:reduced="reduced" name="Khỉ leo cây" :game="game" :titles="titles" :hint="hint"
    :rules="`Có 60 giây và ${hearts} trái tim. Mỗi lần sai mất một tim.`" :poster="poster" @start="play">
    <template #hud>
      <div>Nấc {{ rung }}/{{ topStep }}<div class="track"><div :style="{width:rung/topStep*100+'%'}"></div></div></div>
      <div role="img" :aria-label="'Còn ' + lives + ' tim'" class="hearts">
        <span v-for="n in hearts" :key="n" :class="{ gone: n > lives }">♥</span>
      </div>
    </template>
    <template #stage>
      <ClimbStage :health="state.health" :phase="state.phase" :turns="state.answers.length" :round="round" :reduced="reduced" />
    </template>
  </GameLayout>
</template>

<style scoped src="../../shared/battle.css"></style>
<style scoped>
.hearts { font-size:clamp(20px,5vw,26px); line-height:1; color:#ff6f91; letter-spacing:2px }
.hearts .gone { color:#ffffff38 }
</style>
