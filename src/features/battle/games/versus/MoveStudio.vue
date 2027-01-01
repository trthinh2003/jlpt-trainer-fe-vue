<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed, onUnmounted, ref } from 'vue'
import { attacks, colors, presets, type Avatar } from '@/features/characters/avatars'
import BattleArena from './BattleArena.vue'

const avatar = defineModel<Avatar>({ required:true })
const style = computed(() => avatar.value.styles[avatar.value.hero])
const preview = ref(0)
const expanded = ref(false)
const advancing = ref(false)
let returnTimer: number | undefined
let timer: number | undefined
function resetMotion() {
  const { jump, tilt, color, attack } = presets[avatar.value.hero]
  Object.assign(style.value, { jump, tilt, color, attack })
  play()
}
function play() {
  window.clearTimeout(timer)
  window.clearTimeout(returnTimer)
  advancing.value = true
  returnTimer = window.setTimeout(() => advancing.value = false, 230)
  preview.value++
  timer = window.setTimeout(() => preview.value = 0, 500)
}
onUnmounted(() => {
  window.clearTimeout(timer)
  window.clearTimeout(returnTimer)
})
</script>

<template>
  <details @toggle="expanded=($event.target as HTMLDetailsElement).open">
    <summary>{{ tr('Chọn đòn ·') }} {{ tr(attacks[style.attack]) }}</summary>
    <div class="demo">
      <BattleArena v-if="expanded" :hero="avatar.hero" :look="style" phase="playing" :forward="advancing" :bloom="0"
        :strike="preview ? { actor:0, serial:preview, fast:false, special:false } : null" />
    </div>
    <div class="moves" role="group" :aria-label="tr('Kiểu tấn công')">
      <button v-for="(title,key) in attacks" :key="key" type="button" :aria-pressed="style.attack===key"
        @click="style.attack=key; play()">{{ tr(title) }}</button>
    </div>
    <div class="studio">
      <div class="sliders">
        <label>{{ tr('Độ bật ·') }} {{ style.jump }}%
          <input v-model.number="style.jump" type="range" min="0" max="25" @change="play">
        </label>
        <label>{{ tr('Góc nghiêng ·') }} {{ style.tilt }}°
          <input v-model.number="style.tilt" type="range" min="-20" max="20" @change="play">
        </label>
      </div>
      <div class="colors" role="group" :aria-label="tr('Màu hào quang')">
        <button v-for="(color,i) in colors" :key="color" :style="{'--tint':color}" type="button"
          :aria-label="[tr('Xanh trời'),tr('Hồng'),tr('Vàng'),tr('Tím'),tr('Xanh ngọc'),tr('Đỏ lửa')][i]" :aria-pressed="style.color===color"
          @click="style.color=color;play()"><span>{{ style.color===color?'✓':'' }}</span></button>
      </div>
      <button type="button" @click="play">{{ tr('Thử đòn') }}</button>
      <button type="button" @click="resetMotion">{{ tr('Đặt lại') }}</button>
    </div>
    <small>{{ tr('Tùy chỉnh riêng trên máy này. Sức mạnh và tốc độ tính điểm giữ nguyên.') }}</small>
  </details>
</template>

<style scoped>
details { max-width:820px; margin:8px auto 0; border-radius:16px; color:#403556 }
details[open] { background:#f5eef9; padding:0 10px 14px }
summary { cursor:pointer; line-height:44px; font-weight:700; font-size:14px }
.studio { display:grid; grid-template-columns:2fr 3fr; gap:6px; align-items:center; margin:0 auto 10px; max-width:350px }
.demo { max-width:475px; margin:auto; border-radius:16px; overflow:hidden; text-align:left }
.demo :deep(.stage) { height:clamp(156px,43vw,215px) }
.moves { display:flex; justify-content:center; flex-wrap:wrap; gap:6px; margin:12px auto }
details .moves button { font-size:14px; padding:0 10px; min-height:44px }
details .moves [aria-pressed=true] { background:#58357a; color:white }
.sliders { grid-column:1/-1; display:grid; grid-template-columns:1fr 1fr }
.sliders label { display:block; font-size:14px }
input { display:block; width:95%; margin:0 auto; height:36px; accent-color:#7a4285 }
.colors { grid-column:1/-1; display:flex; justify-content:center }
.studio .colors button { display:grid; place-items:center; background:transparent; border:0; box-shadow:none; padding:0; width:44px; min-height:44px }
.colors span { background:var(--tint); width:30px; height:30px; border-radius:50%; line-height:30px; color:#382342 }
.colors button[aria-pressed=true] span { outline:2px solid #382342 }
.studio button { min-height:44px }
</style>
