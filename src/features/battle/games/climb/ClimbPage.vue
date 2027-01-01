<script setup lang="ts">
import { gloss } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { computed, ref } from 'vue'
import { stepOf, topStep } from '../../shared/battle'
import GameLayout from '../../shared/GameLayout.vue'
import { useBattleGame } from '../../shared/useBattleGame'
import { useStage } from '@/shared/engine/stage'
import { outfits, outfitKey, savedOutfit, type Outfit } from './outfits'
import { hearts, heartsOf } from './climb'
import ClimbStage from './ClimbStage.vue'

const reduced = ref(false)
const round = ref(0)
const game = useBattleGame({ world: 'climb', turn() {}, clear() {} })
const { state, start } = game
const { broken } = useStage()
const outfit = ref(savedOutfit())
let roundOutfit = outfit.value
function dress(next: Outfit) {
  outfit.value = next
  try { localStorage.setItem(outfitKey, next) } catch { /* Keep the choice in this tab. */ }
}
const poster = { scene: 'jungle' as const, photograph: async (won: boolean) => (await import('./photographMonkey')).photographMonkey(won, roundOutfit) }
const rung = computed(() => stepOf(state.value.health))
const lives = computed(() => heartsOf(state.value.health))
const titles = {
  get ready() { return tr('Khỉ leo cây') }, get playing() { return tr('Chọn nghĩa đúng') }, get won() { return tr('Saru lên tới nhà cây rồi!') },
  get lost() { return tr('Saru rơi xuống đất rồi!') }, get timeout() { return tr('Hết giờ!') }, get completed() { return tr('Đã hết thẻ trong lượt này!') },
}
const hint = computed(() => {
  const last = state.value.last
  if (!last) return tr('Trả lời đúng để Saru leo lên một nấc. Đúng liên tiếp 3 câu để nhảy hai nấc!')
  const feedback = last.right ? (last.special ? tr('Nhảy hai nấc!') : tr('Lên một nấc!')) : tr('Dừa rơi trúng đầu!')
  return feedback + '  ' + last.prompt + ' · ' + gloss(last.meaning, last.prompt)
})
async function play(existing?: string) {
  if (await start(existing)) {
    roundOutfit = outfit.value
    round.value++
  }
}
</script>

<template>
  <GameLayout v-model:reduced="reduced" :name="tr('Khỉ leo cây')" :game="game" :titles="titles" :hint="hint"
    :rules="tr('Bạn có {0} trái tim. Mỗi lần sai mất một tim.', [hearts])" :poster="poster" @start="play">
    <template #hud>
      <div>{{ tr('Nấc') }} {{ rung }}/{{ topStep }}<div class="track"><div :style="{width:rung/topStep*100+'%'}"></div></div></div>
      <div role="img" :aria-label="tr('Còn {0} tim', [lives])" class="hearts">
        <span v-for="n in hearts" :key="n" :class="{ gone: n > lives }">♥</span>
      </div>
    </template>
    <template #stage>
      <ClimbStage :outfit="outfit" :health="state.health" :phase="state.phase" :turns="state.answers.length" :round="round" :reduced="reduced" />
    </template>
    <template #picker>
      <fieldset v-if="!broken" class="outfits" :disabled="game.busy.value">
        <legend>{{ tr('Trang phục của Saru') }}</legend>
        <button v-for="(item, id) in outfits" :key="id" type="button" :aria-pressed="outfit === id" @click="dress(id)">
          <span aria-hidden="true">{{ item.icon }}</span> {{ tr(item.name) }}
        </button>
      </fieldset>
    </template>
  </GameLayout>
</template>

<style scoped src="../../shared/battle.css"></style>
<style scoped>
.outfits { display:grid; grid-template-columns:repeat(4,1fr); gap:6px; max-width:470px; min-width:0; margin:12px auto; padding:0; border:0; container-type:inline-size }
.outfits legend { margin:auto auto 7px; font-weight:700; color:#513451 }
.outfits button { display:grid; place-content:center; gap:2px; font-size:14px; padding:5px 2px }
.outfits span { font-size:20px }
.outfits button[aria-pressed=true] { background:#d9f7eb; border-color:#087569; color:#155b50; box-shadow:0 3px #087569 }
@container (max-width:350px) {
  .outfits button { grid-column:span 2; display:block }
}
.hearts { font-size:clamp(20px,5vw,26px); line-height:1; color:#ff6f91; letter-spacing:2px }
.hearts .gone { color:#ffffff38 }
</style>
