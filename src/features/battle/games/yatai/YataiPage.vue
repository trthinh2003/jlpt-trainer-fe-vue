<script setup lang="ts">
import LanguageSettings from '@/shared/components/LanguageSettings.vue'
import { meaningOf, say } from '@/features/path/text'
import { tr } from '@/shared/i18n'
import { computed, nextTick, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import SoundButtons from '@/shared/audio/SoundButtons.vue'
import { useGameSound } from '@/shared/audio/useGameSound'
import { useAvatar } from '@/features/characters/avatars'
import HeroPicker from '@/features/characters/HeroPicker.vue'
import ResultPoster from '../../poster/ResultPoster.vue'
import BattleModes from '../../shared/BattleModes.vue'
import BattleSetup from '../../shared/BattleSetup.vue'
import FullscreenButton from '@/shared/components/FullscreenButton.vue'
import ToolButton from '@/shared/components/ToolButton.vue'
import { enterOnTouch, useFullscreen } from '@/shared/fullscreen'
import { kana, plain } from '@/shared/ruby'
import { dishes, type DishId } from './dishes'
import { guests } from './guests'
import MenuBoard from './MenuBoard.vue'
import { mostCoins, visitors } from './night'
import NightSummary from './NightSummary.vue'
import Pantry from './Pantry.vue'
import RubyText from '@/shared/components/RubyText.vue'
import { useGuestVoice, useNight } from './useNight'
import YataiStage from './YataiStage.vue'

const { avatar, hero, look } = useAvatar()
const { level, state, open, place, serve, next, leave } = useNight()
const { voiced, canSpeak, speaking, speak, hush } = useGuestVoice()
const sound = useGameSound('yatai')
const { full } = useFullscreen()
const reduced = ref(false)
/** The menu is read before the first guest arrives. */
const welcomed = ref(false)
const spoken = ref(true)
/** Settled when a guest arrives, so an order on screen does not disappear once the voices have loaded. */
const aloud = ref(false)
const named = ref(false)
/** 0 hides the order, 1 shows it, 2 adds the readings. */
const written = ref(0)
const ready = useTemplateRef('ready')
const onward = useTemplateRef('onward')

const talking = computed(() => spoken.value && voiced.value)
const playing = computed(() => !!state.value && state.value.phase !== 'done')
const outfit = computed(() => [hero.value, look.value.cut, look.value.fabric, look.value.print, look.value.pin].join())
const visit = computed(() => state.value?.visits[state.value.current])
const guest = computed(() => visit.value && guests[visit.value.guest])
const asking = computed(() => welcomed.value && state.value?.phase === 'asking')
const shown = computed(() => Math.max(written.value, aloud.value ? 0 : 1, Math.min(2, visit.value?.misses ?? 0)))
const coins = computed(() => state.value?.visits.reduce((sum, { coins }) => sum + coins, 0) ?? 0)
const flawless = computed(() => state.value?.visits.filter(({ misses }) => !misses) ?? [])
const remembered = computed(() => [...new Set(flawless.value.flatMap(({ order }) => Object.keys(order.want) as DishId[]))].map(id => plain(dishes[id].name)))
const photograph = async (won: boolean) => (await import('../../poster/photograph')).photographHero(hero.value, look.value, won)
const caption = computed(() => {
  if (!state.value) return tr('Quán đêm yêu quái')
  if (state.value.phase === 'done') return tr('Hết khách rồi, dọn quán thôi!')
  if (!welcomed.value) return tr('Thực đơn đêm nay')
  const name = say(guest.value!.title)
  if (state.value.phase === 'served') return tr('Đúng món rồi! +{0} xu', [visit.value!.coins])
  return visit.value!.misses ? tr('{0} nói chưa đúng', [name]) : tr('{0} gọi món', [name])
})

watch(speaking, sound.hush)

// The lamp burns while a guest waits. It only decides the tip.
const lamp = ref(1)
let lit = 0
let burning: ReturnType<typeof setInterval> | undefined
const patience = computed(() => 20_000 + (visit.value ? kana(guest.value!.hello + visit.value.order.text).length : 0) * 450)
function light() {
  lit = performance.now()
  lamp.value = 1
}
watch(asking, waiting => {
  clearInterval(burning)
  if (waiting) burning = setInterval(() => { lamp.value = Math.max(0, 1 - (performance.now() - lit) / patience.value) }, 250)
})

function utter(text: string) {
  if (!aloud.value || !visit.value) return
  speak(visit.value.guest, plain(text), (problem) => {
    written.value = Math.max(written.value, 1)
    // A blocked sound can still play on the next tap. A missing voice cannot.
    if (problem !== 'failed') aloud.value = false
  })
}
const order = (hello = '') => utter(hello + visit.value!.order.text)
function start() {
  enterOnTouch()
  sound.wake()
  welcomed.value = false
  open()
  sound.play('start')
  sound.begin()
}
function greet() {
  welcomed.value = true
  written.value = 0
  aloud.value = spoken.value && canSpeak(visit.value!.guest)
  light()
  sound.play('guest')
  order(guest.value!.hello)
}
function put(id: DishId, step: 1 | -1) {
  if (!asking.value) return
  place(id, step)
  sound.play('tap')
}
async function offer() {
  const done = asking.value && serve(lamp.value > 0)
  if (!done) return
  hush()
  if (done.reply) {
    sound.play('miss')
    utter(done.reply.text)
    return
  }
  sound.play('hit')
  utter(guest.value!.thanks)
  await nextTick()
  onward.value?.focus({ preventScroll: true })
}
function proceed() {
  hush()
  const now = next()
  if (now?.phase === 'done') {
    sound.end()
    sound.play('won')
  } else if (now) greet()
}
function close() {
  hush()
  sound.end()
  leave()
}
/** Digits fill the tray and hand the focus to the serve button, so Enter serves. */
async function keydown(event: KeyboardEvent) {
  if (!asking.value || event.isComposing || event.ctrlKey || event.altKey || event.metaKey || !/^Digit[1-8]$/.test(event.code)) return
  event.preventDefault()
  put(state.value!.menu[Number(event.code[5]) - 1], event.shiftKey ? -1 : 1)
  await nextTick()
  ready.value?.focus({ preventScroll: true })
}
window.addEventListener('keydown', keydown)
onUnmounted(() => {
  window.removeEventListener('keydown', keydown)
  clearInterval(burning)
})
</script>

<template>
  <main class="battle yatai" :class="{ reduced, full, playing }">
    <header>
      <RouterLink :to="{ name:'vocabs' }">{{ tr('← Kho từ vựng') }}</RouterLink>
      <strong>{{ tr('Quán đêm yêu quái') }}</strong>
      <div class="controls">
        <SoundButtons :sound="sound" />
        <ToolButton icon="calm" text :label="tr('Giảm động')" :pressed="reduced" @click="reduced=!reduced" />
        <FullscreenButton />
      </div>
      <LanguageSettings v-if="!playing && !full" />
    </header>
    <div class="panel">
      <div class="hud">
        <b>{{ state ? tr('{0} xu', [coins]) : tr('Mỗi đêm {0} khách', [visitors]) }}</b>
        <span v-if="state" class="line" aria-hidden="true"><i v-for="(item, i) in state.visits" :key="i" :class="{ on: item.coins, now: playing && i === state.current }"></i></span>
      </div>
      <YataiStage :key="outfit" :hero="hero" :look="look" :state="state" :open="welcomed" :speaking="speaking" :reduced="reduced" />
      <div class="quiz">
        <div class="caption" role="status">{{ caption }}</div>

        <template v-if="asking && state && visit">
          <div v-if="!visit.misses" class="lamp" :class="{ out: !lamp }">
            <span aria-hidden="true">🏮</span><span class="wick"><span :style="{ width: lamp * 100 + '%' }"></span></span>
            <small>{{ lamp ? tr('Nhanh tay được thưởng') : tr('Cứ thong thả') }}</small>
          </div>
          <div class="order">
            <p v-if="shown" class="said"><RubyText :text="visit.order.text" :kana="shown > 1" /></p>
            <p v-if="visit.misses > 1" class="meaning">{{ meaningOf(visit.order.meaning) }}</p>
            <p v-if="state.reply && visit.misses > 1" class="reply">{{ meaningOf(state.reply.meaning) }}</p>
            <div class="aids">
              <button v-if="aloud" type="button" @click="order()">{{ tr('Nghe lại') }}</button>
              <button v-if="shown < 2" type="button" @click="written = shown + 1">{{ shown ? tr('Cách đọc') : tr('Hiện chữ') }}</button>
              <button type="button" :aria-pressed="named" @click="named=!named">{{ tr('Tên món') }}</button>
            </div>
          </div>
          <Pantry :menu="state.menu" :tray="state.tray" :named="named" @place="put" />
          <button ref="ready" class="start serve" :disabled="!Object.keys(state.tray).length" @click="offer"><span lang="ja">どうぞ</span> · {{ tr('Mời khách') }}</button>
        </template>

        <template v-else-if="playing && state && visit && guest">
          <template v-if="welcomed">
            <p class="said"><RubyText :text="visit.order.text" /></p>
            <p class="meaning">{{ meaningOf(visit.order.meaning) }}</p>
            <p class="reply thanks">{{ meaningOf(guest.thanksMeaning) }}</p>
            <button ref="onward" class="start" @click="proceed">{{ state.current + 1 < state.visits.length ? tr('Khách tiếp theo') : tr('Đóng quán') }}</button>
          </template>
          <template v-else>
            <p>{{ tr('Xem qua tên món và cách đếm. Khi khách gọi, bạn bày đúng món, đúng số lượng rồi mời khách.') }}</p>
            <MenuBoard :menu="state.menu" />
            <button class="start" @click="greet">{{ tr('Đón khách') }}</button>
          </template>
        </template>

        <template v-else>
          <p v-if="!state">{{ tr('Khách yêu quái gọi món bằng tiếng Nhật. Nghe kỹ rồi bày đúng món, đúng số lượng. Bày sai thì khách sẽ nói lại.') }}</p>
          <template v-else>
            <p>{{ tr('Đúng ngay lần đầu {0}/{1} khách, thu {2}/{3} xu.', [flawless.length, visitors, coins, mostCoins]) }}</p>
            <NightSummary :visits="state.visits" />
            <ResultPoster scene="stall" :game="tr('Quán đêm yêu quái')" won :victory="tr('Quán đông khách!')" :photograph="photograph" :remembered="remembered"
              :stats="[{ label:tr('Đúng ngay'), value:`${flawless.length}/${visitors}` }, { label:tr('Tiền thu'), value:`${coins}/${mostCoins}` }]" />
          </template>
          <HeroPicker v-model="avatar" />
          <BattleSetup v-model:level="level" :levels="[5,4,3]" :busy="false" :label="state ? tr('Mở quán đêm nữa') : tr('Mở quán')" @start="start">
            <div class="ways" role="group" :aria-label="tr('Khách gọi món bằng')">
              <button type="button" :aria-pressed="talking" :disabled="!voiced" @click="spoken=true"><span aria-hidden="true">🗣️</span> {{ tr('Khách nói') }}</button>
              <button type="button" :aria-pressed="!talking" @click="spoken=false"><span aria-hidden="true">📜</span> {{ tr('Khách viết giấy') }}</button>
            </div>
            <p class="note">{{ voiced ? tr('Câu gọi món khó dần theo mẫu câu N{0}. Mỗi đêm mở quán được tính là một ngày học.', [level]) : tr('Máy này chưa có giọng đọc tiếng Nhật nên khách sẽ viết giấy.') }}</p>
          </BattleSetup>
          <BattleModes class="modes" />
        </template>
        <button v-if="playing" class="leave" @click="close">{{ tr('Nghỉ tay') }}</button>
      </div>
    </div>
  </main>
</template>

<style scoped src="../../shared/battle.css"></style>
<style scoped>
.yatai .hud { background:#3a2358; gap:12px }
.yatai.playing, .yatai.full { background:#2a1a47 }
.line { display:flex; gap:7px }
i { width:14px; height:14px; border-radius:50%; background:#ffffff30; transition:background .3s }
.on { background:#ffc65c }
.now { outline:2px solid #ffe49e; outline-offset:2px }
.lamp { display:flex; align-items:center; gap:8px; max-width:460px; margin:4px auto; text-align:left }
.lamp small { min-width:132px; color:#7a4a1c }
.wick { flex:1; height:8px; border-radius:8px; background:#eadccb; overflow:hidden }
.wick span { display:block; height:100%; border-radius:8px; background:linear-gradient(90deg,#ff8a5c,#ffc65c); transition:width .25s linear }
.out > span:first-child { filter:grayscale(1); opacity:.6 }
.order { max-width:520px; margin:0 auto }
.quiz .said { margin:6px auto; min-height:0; font-size:clamp(18px,1.7vw,26px); line-height:1.95; font-weight:700; color:#302643 }
.quiz .meaning { margin:2px auto 6px; min-height:0; font-size:14px; color:#5b4658 }
.quiz .reply { width:fit-content; min-height:0; margin:6px auto; padding:7px 16px; border-radius:16px; background:#ffe6e0; color:#7c2231; font-size:15px; line-height:1.4 }
.quiz .thanks { background:#e3f4e8; color:#1d5b45 }
.aids { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; margin:6px 0 }
.quiz .aids button { min-height:44px; padding:0 clamp(7px,2vw,14px); font-size:clamp(13px,3.5vw,14px); white-space:nowrap }
.quiz .aids [aria-pressed=true], .quiz .ways [aria-pressed=true] { background:#d8f4ea; color:#105f54; border-color:#147269 }
.ways { display:grid; grid-template-columns:1fr 1fr; gap:6px; max-width:390px; margin:10px auto 6px }
.quiz .ways button { min-height:44px; font-size:14px }
.quiz .ways button:disabled { cursor:not-allowed }
.note { font-size:14px; margin:4px auto }
.modes { margin-top:16px }
.quiz .start { display:block; margin-top:12px }
.quiz .serve:disabled { opacity:.5; cursor:not-allowed }
.playing .quiz .start { position:sticky; bottom:0; z-index:1; box-shadow:0 3px #e5d9c9,0 0 0 8px #fff6ef }
.quiz .leave { display:block; margin:12px auto 0; min-height:44px; padding-inline:16px; box-shadow:none; background:none; border-color:transparent; color:#694e50; text-decoration:underline }
@media(max-height:540px) and (orientation:landscape) {
  .yatai.playing .quiz .start { margin-top:6px }
  .yatai.playing .quiz .leave { margin-top:4px }
  .yatai .quiz .said { font-size:16px; line-height:1.75; margin:0 auto }
  .yatai .quiz .reply { font-size:13px; padding:2px 12px }
  .yatai .quiz .aids { margin:3px 0 }
  .yatai .quiz .aids button { padding:0 8px; font-size:13px }
  .playing .lamp { margin:0 auto }
  .playing .lamp small { display:none }
}
</style>
