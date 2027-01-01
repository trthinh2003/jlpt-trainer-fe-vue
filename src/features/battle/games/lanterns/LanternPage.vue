<script setup lang="ts">
import { gloss } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { computed, ref } from 'vue'
import { useAvatar } from '@/features/characters/avatars'
import HeroPicker from '@/features/characters/HeroPicker.vue'
import { stepOf, topStep } from '../../shared/battle'
import GameLayout from '../../shared/GameLayout.vue'
import { useBattleGame } from '../../shared/useBattleGame'
import LanternStage from './LanternStage.vue'

const { avatar, hero, look } = useAvatar()
const reduced = ref(false)
const game = useBattleGame({ world: 'lanterns', turn() {}, clear() {} })
const { state, busy, error, start, answer } = game
const poster = { scene: 'festival' as const, photograph: async (won: boolean) => (await import('../../poster/photograph')).photographHero(hero.value, look.value, won) }
const lit = computed(() => stepOf(state.value.health))
const outfit = computed(() => [hero.value, look.value.cut, look.value.fabric, look.value.print, look.value.pin].join())
const titles = {
  get ready() { return tr('Lễ hội đèn lồng') }, get playing() { return tr('Tìm đèn đúng nghĩa') }, get won() { return tr('Sáng cả lễ hội!') },
  get lost() { return tr('Hết lượt rồi!') }, get timeout() { return tr('Hết giờ!') }, get completed() { return tr('Đã hết thẻ trong lượt này!') },
}
const hint = computed(() => {
  const last = state.value.last
  if (!last) return tr('Chạm đèn theo số đáp án.')
  const feedback = last.right ? (last.special ? tr('Hai đèn!') : tr('Đúng!')) : tr('Sai rồi!')
  return feedback + '  ' + last.prompt + ' · ' + gloss(last.meaning, last.prompt)
})
</script>

<template>
  <GameLayout v-model:reduced="reduced" class="festival" :name="tr('Lễ hội đèn lồng')" :game="game" :titles="titles" :hint="hint"
    :rules="tr('Thắp đủ 10 đèn để thắng. Đúng 3 câu liên tiếp được 2 đèn, sai mất 20 HP.')" :poster="poster" @start="start">
    <template #hud>
      <div>{{ hero }} · {{ state.health[0] }} HP<div class="track"><div :style="{width:state.health[0]+'%'}"></div></div></div>
      <div>{{ tr('Đèn') }} {{ lit }}/{{ topStep }}<div class="track"><div :style="{width:lit/topStep*100+'%'}"></div></div></div>
    </template>
    <template #stage>
      <LanternStage :key="outfit" :hero="hero" :look="look" :question="state.question" :last="state.last"
        :phase="state.phase" :disabled="busy || !!error" :reduced="reduced" @answer="answer" />
    </template>
    <template #hint>
      <span v-if="!state.last && !reduced" class="keys"> {{ tr('Dùng WASD hoặc phím mũi tên để di chuyển.') }}</span>
    </template>
    <template #picker><HeroPicker v-model="avatar" /></template>
  </GameLayout>
</template>

<style scoped src="../../shared/battle.css"></style>
<style scoped>
@media (pointer:coarse), (prefers-reduced-motion:reduce) {
  .keys { display:none }
}
.festival.playing :deep(.options kbd) { display:inline-block; background:#ffda89; color:#302643 }
@media(max-width:480px), (max-height:540px) {
  .festival.playing :deep(.quiz) { padding:6px 8px }
  .festival.playing :deep(.quiz p) { margin:3px auto; font-size:13px; line-height:1.2 }
  .festival.playing :deep(h1) { font-size:clamp(25px,6vh,34px); margin:2px 0 6px }
  .festival.playing :deep(.options) { gap:6px }
  .festival.playing :deep(.options button) { gap:4px; padding:4px; font-size:13px; line-height:1.2; text-align:left }
  .festival.playing :deep(.options kbd) { padding:2px 4px }
}
@media(max-width:480px) and (orientation:portrait) {
  .festival.playing :deep(.panel) { grid-template-rows:auto minmax(0,1fr) fit-content(62%) }
}
</style>
