<script setup lang="ts">
import { gloss } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { computed, ref, shallowRef } from 'vue'
import { useAvatar } from '@/features/characters/avatars'
import HeroPicker from '@/features/characters/HeroPicker.vue'
import GameLayout from '../../shared/GameLayout.vue'
import { useStage } from '@/shared/engine/stage'
import { useBattleGame } from '../../shared/useBattleGame'
import BattleArena from './BattleArena.vue'
import MoveStudio from './MoveStudio.vue'
import { createMotion, type Strike } from './strikes'

const { avatar, hero, look } = useAvatar()
const { flat, broken } = useStage()
const reduced = ref(false)
const strike = shallowRef<Strike | null>(null)
const forward = ref(false)
const bloom = ref(0)
const motion = createMotion((hit, advance) => {
  strike.value = hit
  forward.value = advance
  if (advance && hit?.special) bloom.value = hit.serial
})
const game = useBattleGame({
  world: 'versus',
  turn: last => motion.strike(last.right, last.special),
  clear() {
    motion.clear()
    bloom.value = 0
  },
})
const { state, start } = game
const poster = { scene: 'shrine' as const, photograph: async (won: boolean) => (await import('../../poster/photograph')).photographHero(hero.value, look.value, won) }
const titles = {
  get ready() { return tr('Đấu từ vựng') }, get playing() { return tr('Chọn nghĩa đúng') }, get won() { return tr('Bạn thắng!') },
  get lost() { return tr('Yuki thắng!') }, get timeout() { return tr('Hết giờ!') }, get completed() { return tr('Đã hết thẻ trong lượt này!') },
}
const hint = computed(() => {
  const last = state.value.last
  if (!last) return tr('Trả lời đúng để ') + hero.value + tr(' ra đòn. Đúng liên tiếp 3 câu để đánh mạnh!')
  const feedback = last.right ? (last.special ? tr('Liên kích!') : tr('Đúng!')) : tr('Sai rồi!')
  return feedback + '  ' + last.prompt + ' · ' + gloss(last.meaning, last.prompt)
})
</script>

<template>
  <GameLayout v-model:reduced="reduced" name="Kotoba Battle" :game="game" :titles="titles" :hint="hint"
    :rules="tr('Đánh tới khi một bên hết HP. Mỗi lần sai, Yuki sẽ phản công.')" :poster="poster" @start="start">
    <template #controls>
      <button v-if="!broken" :aria-label="tr('Sân đấu 3D')" :aria-pressed="!flat" @click="flat=!flat">3D</button>
    </template>
    <template #hud>
      <div v-for="(hp,i) in state.health" :key="i">
        {{ i ? 'Yuki' : hero }} · {{ hp }} HP
        <div class="track"><div :style="{width:hp+'%'}"></div></div>
      </div>
    </template>
    <template #stage>
      <BattleArena :hero="hero" :look="look" :phase="state.phase" :strike="strike" :forward="forward" :bloom="bloom" :combo="state.combo" :reduced="reduced" />
    </template>
    <template #picker><HeroPicker v-model="avatar" /><MoveStudio v-model="avatar" /></template>
  </GameLayout>
</template>

<style scoped src="../../shared/battle.css"></style>
