<script setup lang="ts">
import { gloss } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { computed, ref, useTemplateRef } from 'vue'
import { heroes, useAvatar } from '@/features/characters/avatars'
import HeroPicker from '@/features/characters/HeroPicker.vue'
import { shuffle, topStep } from '../../shared/battle'
import GameLayout from '../../shared/GameLayout.vue'
import ToolButton from '@/shared/components/ToolButton.vue'
import { useBattleGame } from '../../shared/useBattleGame'
import { hearts, heartsOf, standings } from './race'
import RaceStage from './RaceStage.vue'
import TrackPicker from './TrackPicker.vue'
import { useTrack } from './useTrack'

const { avatar, hero, look } = useAvatar()
const { track, seat } = useTrack()
const reduced = ref(false)
const lane = ref<number | null>(null)
const stage = useTemplateRef('stage')
const battle = useBattleGame({ world: 'race', solo: () => solos[track.value], turn() {}, clear() {} })
const { state, busy, error, start, sound } = battle
/** The answer buttons steer. The answer counts once the kart goes through the gate. */
const game = {
  ...battle,
  async answer(id: number | string, choice: string) {
    const q = state.value.question
    if (q?.id === id) stage.value?.steer(q.choices.indexOf(choice))
  },
}
const solos = { satoyama: 'marimba', sakura: 'koto', neon: 'lead', momiji: 'flute' } as const
const crew = shuffle(heroes, Math.random)
const rivals = computed(() => crew.filter(name => name !== hero.value).slice(0, 3))
const race = computed(() => standings(state.value.health, state.value.answers.length))
const lives = computed(() => heartsOf(state.value.health))
const outfit = computed(() => [track.value, hero.value, look.value.cut, look.value.fabric, look.value.print, look.value.pin].join())
const poster = { scene: 'race' as const, photograph: async (won: boolean) => (await import('./photographRacer')).photographRacer(hero.value, look.value, won) }
const titles = {
  get ready() { return tr('Đua xe từ vựng') }, get playing() { return tr('Lái vào làn có nghĩa đúng') },
  get won() { return race.value.place === 1 ? tr('Về đích hạng nhất!') : tr('Về đích hạng {0}!', [race.value.place]) },
  get lost() { return tr('Xe hỏng mất rồi!') }, get timeout() { return tr('Hết giờ!') }, get completed() { return tr('Đã hết thẻ trong lượt này!') },
}
const hint = computed(() => {
  const last = state.value.last
  if (!last) return tr('Bấm đáp án để vào làn. Chưa chọn thì cả đường đua chờ bạn.')
  const feedback = last.right ? (last.special ? tr('Siêu tăng tốc!') : tr('Tăng tốc!')) : tr('Trượt bánh rồi!')
  return feedback + '  ' + last.prompt + ' · ' + gloss(last.meaning, last.prompt)
})
</script>

<template>
  <GameLayout v-model:reduced="reduced" class="race" :name="tr('Đua xe từ vựng')" :game="game" :titles="titles" :hint="hint" :chosen="lane"
    :rules="tr('Chọn đúng thì xe chạy nhanh hơn, chọn sai thì xe chậm lại. Qua {0} chặng là về đích, đúng 3 câu liên tiếp được 2 chặng. Sai {1} lần là xe hỏng.', [topStep, hearts])"
    :poster="poster" @start="start">
    <template #controls>
      <ToolButton icon="wheel" text :label="tr('Ghế lái')" :pressed="seat === 'cockpit'" @click="seat = seat === 'chase' ? 'cockpit' : 'chase'" />
    </template>
    <template #hud>
      <div class="car">{{ tr('Hạng {0}', [race.place]) }}
        <span role="img" :aria-label="tr('Còn {0} tim', [lives])" class="hearts"><i v-for="n in hearts" :key="n" :class="{ gone: n > lives }">♥</i></span>
      </div>
      <div>{{ tr('Chặng {0}/{1}', [race.steps, topStep]) }}<div class="track"><div :style="{ width: race.steps / topStep * 100 + '%' }"></div></div></div>
    </template>
    <template #stage>
      <RaceStage :key="outfit" ref="stage" :hero="hero" :looks="avatar.styles" :rivals="rivals" :track="track" :seat="seat" :question="state.question"
        :last="state.last" :phase="state.phase" :steps="race.steps" :others="race.others" :disabled="busy || !!error" :reduced="reduced"
        @answer="battle.answer" @lane="value => lane = value" @cue="sound.play" @motor="sound.engine" />
    </template>
    <template #hint>
      <span v-if="!state.last && !reduced" class="keys"> {{ tr('Có thể dùng phím ← → để đổi làn, ↑ để giữ làn.') }}</span>
    </template>
    <template #picker>
      <TrackPicker v-model="track" />
      <HeroPicker v-model="avatar" />
    </template>
  </GameLayout>
</template>

<style scoped src="../../shared/battle.css"></style>
<style scoped>
.car { display:flex; flex-wrap:wrap; align-items:center; gap:2px 14px; font-weight:800; font-size:1.12em }
.hearts { font-size:clamp(17px,4vw,23px); line-height:1; letter-spacing:2px; color:#ff6f91 }
.hearts i { font-style:normal }
/* Progress fills up toward the finish, unlike the health bar of an opponent. */
.race :deep(.hud > div:nth-child(2) .track div) { margin-left:0; background:#ffcf5a }
.hearts .gone { color:#ffffff38 }
@media(pointer:coarse), (prefers-reduced-motion:reduce) { .keys { display:none } }

/* While racing the road fills the screen. The word hangs over it, and the answers line up like the lanes. */
.race.playing :deep(.panel) { grid-template:auto minmax(0,1fr) auto / minmax(0,1fr); position:relative }
.race.playing :deep(.quiz) { overflow:visible; padding:8px max(10px,2vw) max(10px,env(safe-area-inset-bottom)); background:#302643 }
.race.playing :deep(.quiz .caption) { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%) }
.race.playing :deep(.quiz p) { margin:0 auto 8px; min-height:0; color:#fff6e4; font-size:clamp(13px,1.25vw,17px); line-height:1.3 }
.race.playing :deep(h1) {
  position:absolute; z-index:2; left:50%; top:clamp(66px,11vh,104px); translate:-50% 0; margin:0; padding:.06em .5em .1em; max-width:70%;
  font-size:clamp(34px,min(6vw,9vh),84px); line-height:1.25; color:#33264a; background:#fffdf6; border:4px solid #e8505b; border-radius:.34em; box-shadow:0 5px 0 #a8323f,0 10px 26px #2a184555; pointer-events:none;
}
.race.playing :deep(.options) { grid-template-columns:repeat(4,minmax(0,1fr)); gap:clamp(6px,1vw,14px); max-width:1240px; margin:0 auto }
.race.playing :deep(.options button) { --lane:#ff6f87; min-height:clamp(54px,9vh,82px); padding:6px 8px; border:0; border-bottom:5px solid var(--lane); font-size:clamp(13px,1.45vw,21px); line-height:1.2; text-align:left; box-shadow:none; background:#fffdf6 }
.race.playing :deep(.options button:nth-child(2)) { --lane:#2fc4b8 }
.race.playing :deep(.options button:nth-child(3)) { --lane:#ffb03d }
.race.playing :deep(.options button:nth-child(4)) { --lane:#a98bff }
.race.playing :deep(.options button[aria-pressed=true]) { background:color-mix(in srgb,var(--lane) 34%,white); box-shadow:0 0 0 3px var(--lane) }
.race.playing :deep(.options kbd) { display:inline-block; flex:none; color:#33264a; background:var(--lane) }
@media(max-width:560px) {
  .race.playing :deep(.options button) { flex-direction:column; justify-content:center; gap:4px; min-height:92px; padding:6px 3px; text-align:center; font-size:13px; overflow-wrap:anywhere }
}
@media(max-height:540px) and (orientation:landscape) {
  .race.playing :deep(h1) { top:58px; font-size:32px; border-width:3px }
  .race.playing :deep(.quiz) { padding-block:5px 6px }
  .race.playing :deep(.quiz p) { margin-bottom:4px; font-size:12px }
  .race.playing :deep(.options button) { min-height:44px; padding:3px 6px; font-size:13px }
}
</style>
