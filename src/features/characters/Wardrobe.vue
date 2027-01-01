<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { defineAsyncComponent, ref } from 'vue'
import { cutsFor, fabrics, isBoy, pins, prints, type Avatar, type Fashion } from './avatars'
import { useStage } from '@/shared/engine/stage'
import HeroSprite from './flat/HeroSprite.vue'

const DollMirror = defineAsyncComponent({
  loader: () => import('./DollMirror.vue'),
  onError: (_error, _retry, fail) => { broken.value = true; fail() },
})
const { flat, broken } = useStage()

const avatar = defineModel<Avatar>({required:true})
const dialog = ref<HTMLDialogElement>()
const opened = ref(false)
const draft = ref<Fashion>({ cut:'original', pin:'none', fabric:'plum', print:'plain' })
function open() {
  const { cut, fabric, pin, print } = avatar.value.styles[avatar.value.hero]
  draft.value = { cut, fabric, pin, print }
  opened.value = true
  dialog.value?.showModal()
}
function save() {
  Object.assign(avatar.value.styles[avatar.value.hero], draft.value)
  dialog.value?.close()
}
function dye(color: Fashion['fabric']) {
  if (draft.value.cut === 'original') draft.value.cut = 'lace'
  draft.value.fabric = color
}
</script>

<template>
  <button type="button" class="wardrobe" @click="open">{{ tr('✧ Phòng thay đồ ·') }} {{ avatar.hero }}</button>
  <dialog ref="dialog" :aria-label="tr('Phòng thay đồ')" @close="opened=false">
    <div class="fitting">
      <div class="mirror">
        <DollMirror v-if="opened && !flat && !broken" :hero="avatar.hero"
          :look="{...avatar.styles[avatar.hero], ...draft}" @lost="broken=true" />
        <div v-else class="doll"><HeroSprite :hero="avatar.hero" :look="{...draft, attack:avatar.styles[avatar.hero].attack}"/></div>
        <strong :class="{ below: !flat && !broken }">{{ avatar.hero }}</strong>
      </div>
      <div class="choices">
        <h2>{{ tr('Phòng thay đồ') }}</h2>
        <fieldset>
          <legend>{{ tr('Trang phục') }}</legend>
          <button v-for="(title,key) in cutsFor(avatar.hero)" :key="key" type="button" :aria-pressed="draft.cut===key"
            @click="draft.cut=key">{{ tr(title) }}</button>
        </fieldset>
        <fieldset class="dyes">
          <legend>{{ tr('Màu vải ·') }} {{ draft.cut==='original'?(isBoy(avatar.hero)?tr('Chọn màu để thử vest'):tr('Chọn màu để thử váy')):tr(fabrics[draft.fabric][0]) }}</legend>
          <button v-for="(fabric,key) in fabrics" :key="key" type="button" :aria-label="tr(fabric[0])"
            :aria-pressed="draft.cut!=='original' && draft.fabric===key" @click="dye(key)">
            <span :style="{ background:'linear-gradient(135deg,'+fabric[2]+' 50%,'+fabric[1]+' 50%)' }"></span>
          </button>
        </fieldset>
        <fieldset v-if="draft.cut!=='original'" class="prints">
          <legend>{{ tr('Họa tiết') }}</legend>
          <button v-for="(title,key) in prints" :key="key" type="button" :aria-pressed="draft.print===key"
            @click="draft.print=key">{{ tr(title) }}</button>
        </fieldset>
        <fieldset>
          <legend>{{ tr('Phụ kiện tóc') }}</legend>
          <button v-for="(title,key) in pins" :key="key" type="button" :aria-pressed="draft.pin===key"
            @click="draft.pin=key">{{ tr(title) }}</button>
        </fieldset>
        <small>{{ tr('Lưu riêng cho') }} {{ avatar.hero }} {{ tr('trên trình duyệt này.') }}</small>
      </div>
      <div class="actions">
        <button type="button" @click="dialog?.close()">{{ tr('Hủy') }}</button>
        <button type="button" class="save" @click="save">{{ tr('Mặc vào trận') }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
button.wardrobe { margin-top:12px; background:#f7ecff; border-color:#cbb0e1; padding:0 24px; color:#603676; min-height:44px }
dialog { --tall:92dvh; width:min(92vw,670px); max-width:96vw; max-height:var(--tall); padding:0; border:none; border-radius:24px; color:#412947; background:#fffbf6; overscroll-behavior:contain }
dialog::backdrop { background:#24102ebd }
.fitting { display:grid; grid-template-columns:42% 58% }
.mirror { position:sticky; top:0; grid-row:span 2; max-height:var(--tall); display:grid; align-content:center; justify-items:center; background:radial-gradient(ellipse,#fffeec 16%,#fbe4ec 51%,#cfbdfc); gap:12px; overflow:hidden }
.doll { width:86%; margin-top:15%; filter:drop-shadow(0 6px 0 #9962a429) }
.mirror strong { background:#ffffffba; padding:4px 24px; border-radius:22px; color:#65418a }
.mirror strong.below { position:absolute; bottom:14px }
.choices { padding:18px 18px 0; text-align:left }
h2 { margin:0 0 14px; font-size:22px }
fieldset,.actions { display:grid; grid-template-columns:1fr 1fr; gap:7px; border:none; padding:0; margin:0 0 14px; min-width:0 }
legend { font-weight:700; margin-bottom:6px; font-size:14px }
dialog .fitting button { min-height:44px; font-size:14px; padding:0 3px; background:white; box-shadow:none }
.prints { grid-template-columns:repeat(4,minmax(0,1fr)); gap:3px }
dialog .prints button { font-size:13px; padding:0 }
dialog .fitting button[aria-pressed=true] { color:#642479; background:#f5e9ff; border:2px solid #9462bb }
.dyes { grid-template-columns:repeat(4,1fr); gap:1px }
dialog .fitting .dyes button { border-color:transparent; background:none; display:grid; place-items:center; padding:0 }
dialog .dyes span { box-sizing:border-box }
dialog .dyes [aria-pressed=true] span { outline:2px solid #7428aa; outline-offset:2px }
.dyes span { width:28px; height:28px; border-radius:50%; box-shadow:0 0 0 1px #40233733 }
.actions { grid-column:2; padding:12px 18px 16px; background:#fffbf6; margin:0; position:sticky; bottom:0; grid-template-columns:1fr 2fr }
dialog .fitting button.save { color:white; background:#70418f; border-color:#70418f }
@media(max-width:600px) and (orientation:portrait) {
  .fitting { grid-template-columns:100% }
  .mirror { z-index:1; grid-row:auto; height:clamp(135px,27dvh,225px); align-content:end }
  .mirror strong { position:absolute; bottom:8px; left:8px; padding:3px 9px; font-size:13px }
  .doll { width:clamp(109px,22dvh,185px); margin-top:0 }
  .choices { padding:12px 10px 0 }
  h2 { display:none }
  .actions { grid-column:1; padding:10px }
}
@media(max-height:490px) and (orientation:portrait) { .mirror { position:relative } }
@media(max-height:540px) and (orientation:landscape) {
  dialog { --tall:94dvh; width:min(94vw,780px) }
  .mirror strong { position:absolute; bottom:8px; left:8px; padding:3px 9px; font-size:13px }
  .doll { width:min(86%,62dvh); margin-top:0 }
  .choices { padding:12px 14px 0 }
  h2 { display:none }
  fieldset { margin-bottom:10px }
  legend { margin-bottom:4px }
  .actions { padding:8px 14px 10px }
}
@media(max-height:540px) and (orientation:landscape) and (min-width:740px) {
  .choices fieldset { grid-template-columns:repeat(4,minmax(0,1fr)) }
  .choices .dyes { grid-template-columns:repeat(8,1fr) }
}
</style>
