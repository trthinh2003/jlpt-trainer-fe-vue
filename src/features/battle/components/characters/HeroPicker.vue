<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { attacks, colors, heroes, presets, type Avatar } from '../../logic/avatars'
import { usePortraits } from '../../logic/usePortraits'
import BattleArena from '../BattleArena.vue'
import Wardrobe from './Wardrobe.vue'
import HeroSprite from './HeroSprite.vue'

const avatar = defineModel<Avatar>({ required:true })
const { images, flat, broken } = usePortraits(() => avatar.value)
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
  <section aria-label="Nhân vật và hoạt họa">
    <div class="portraits" role="group" aria-label="Chọn nhân vật">
      <button v-for="name in heroes" :key="name" type="button" :aria-pressed="avatar.hero===name"
        :style="{'--tint':presets[name].color}" @click="avatar.hero=name">
        <span>
          <img v-if="!flat && !broken && images[name]" :src="images[name]" width="200" height="180" alt="">
          <HeroSprite v-else :hero="name" :look="avatar.styles[name]" />
        </span>{{ name }}
      </button>
    </div>
    <Wardrobe v-model="avatar"/>
    <details @toggle="expanded=($event.target as HTMLDetailsElement).open">
      <summary>Chọn đòn · {{ attacks[style.attack] }}</summary>
      <div class="demo">
        <BattleArena v-if="expanded" :hero="avatar.hero" :look="style" phase="playing" :forward="advancing" :bloom="0"
          :strike="preview ? { actor:0, serial:preview, fast:false, special:false } : null" />
      </div>
      <div class="moves" role="group" aria-label="Kiểu tấn công">
        <button v-for="(title,key) in attacks" :key="key" type="button" :aria-pressed="style.attack===key"
          @click="style.attack=key; play()">{{ title }}</button>
      </div>
      <div class="studio">
        <div class="sliders">
          <label>Độ bật · {{ style.jump }}%
            <input v-model.number="style.jump" type="range" min="0" max="25" @change="play">
          </label>
          <label>Góc nghiêng · {{ style.tilt }}°
            <input v-model.number="style.tilt" type="range" min="-20" max="20" @change="play">
          </label>
        </div>
        <div class="colors" role="group" aria-label="Màu hào quang">
          <button v-for="(color,i) in colors" :key="color" :style="{'--tint':color}" type="button"
            :aria-label="['Xanh trời','Hồng','Vàng','Tím','Xanh ngọc','Đỏ lửa'][i]" :aria-pressed="style.color===color"
            @click="style.color=color;play()"><span>{{ style.color===color?'✓':'' }}</span></button>
        </div>
        <button type="button" @click="play">Thử đòn</button>
        <button type="button" @click="resetMotion">Đặt lại</button>
      </div>
      <small>Tùy chỉnh riêng trên máy này. Sức mạnh và tốc độ tính điểm giữ nguyên.</small>
    </details>
  </section>
</template>

<style scoped>
section { max-width:610px; margin:14px auto 0; container-type:inline-size }
.portraits { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:7px; padding:4px }
@container(max-width:400px) {
  .portraits { grid-template-columns:repeat(4,minmax(0,1fr)); max-width:340px; margin:auto }
}
.portraits button:first-child :deep(svg) { transform:translateY(9%) scale(1.04) }
.portraits button { padding:4px 0 6px; font-size:clamp(11px,2.9vw,14px); background:linear-gradient(white,color-mix(in srgb,var(--tint) 26%,white)) }
.portraits button[aria-pressed=true] { outline:2px solid #176b64; background:color-mix(in srgb,var(--tint) 52%,white); color:#342337 }
.portraits span { display:block; overflow:hidden; aspect-ratio:1.12 }
.portraits :deep(svg) { transform:scale(1.26); transform-origin:50% 12% }
.portraits img { display:block; width:100%; height:100%; object-fit:cover }
.portraits :deep(*) { animation:none!important }
details { margin-top:8px; border-radius:16px; color:#403556 }
details[open] { background:#f5eef9; padding:0 10px 14px }
summary { cursor:pointer; line-height:44px; font-weight:700; font-size:14px }
.studio { display:grid; grid-template-columns:2fr 3fr; gap:6px; align-items:center; margin:0 auto 10px; max-width:350px }
.demo { max-width:475px; margin:auto; border-radius:16px; overflow:hidden; text-align:left }
.demo :deep(.stage) { height:clamp(156px,43vw,215px) }
.moves { display:flex; justify-content:center; flex-wrap:wrap; gap:6px; margin:12px auto }
section .moves button { font-size:14px; padding:0 10px; min-height:44px }
section .moves [aria-pressed=true] { background:#58357a; color:white }
.sliders { grid-column:1/-1; display:grid; grid-template-columns:1fr 1fr }
.sliders label { display:block; font-size:14px }
input { display:block; width:95%; margin:0 auto; height:36px; accent-color:#7a4285 }
.colors { grid-column:1/-1; display:flex; justify-content:center }
.studio .colors button { display:grid; place-items:center; background:transparent; border:0; box-shadow:none; padding:0; width:44px; min-height:44px }
.colors span { background:var(--tint); width:30px; height:30px; border-radius:50%; line-height:30px; color:#382342 }
.colors button[aria-pressed=true] span { outline:2px solid #382342 }
.studio button { min-height:44px }
</style>
