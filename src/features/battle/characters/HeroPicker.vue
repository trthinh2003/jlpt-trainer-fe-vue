<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { attacks, colors, heroes, presets, type Avatar } from './avatars'
import { usePortraits } from './usePortraits'
import BattleArena from '../games/versus/BattleArena.vue'
import Wardrobe from './Wardrobe.vue'
import HeroSprite from './flat/HeroSprite.vue'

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
        <span class="photo">
          <template v-if="!flat && !broken && images[name]">
            <img :src="images[name].rest" width="352" height="372" alt="">
            <img class="happy" :src="images[name].happy" width="352" height="372" alt="">
          </template>
          <HeroSprite v-else :hero="name" :look="avatar.styles[name]" />
        </span>
        <b>{{ name }}</b>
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
section { max-width:820px; margin:14px auto 0; container-type:inline-size }
.portraits { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:12px; padding:6px }
@container(max-width:600px) {
  .portraits { grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; padding:4px }
}
section .portraits button {
  position:relative; padding:0; overflow:hidden; border:2px solid white; border-radius:18px; transition:transform .18s, box-shadow .18s;
  background:radial-gradient(circle at 50% 42%,white 0 26%,transparent 62%),linear-gradient(color-mix(in srgb,var(--tint) 38%,white),color-mix(in srgb,var(--tint) 86%,white));
  box-shadow:0 0 0 1px color-mix(in srgb,var(--tint) 60%,#8a7f8f),0 5px 12px color-mix(in srgb,var(--tint) 40%,transparent);
}
.photo { display:block; position:relative; overflow:hidden; aspect-ratio:352/372 }
.portraits img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:opacity .16s }
.portraits .happy { opacity:0 }
.portraits b { display:block; padding:5px 4px 6px; font-size:clamp(12px,2.6cqw,15px); line-height:1.2; color:#33233d; background:white }
section .portraits button[aria-pressed=true] { transform:translateY(-3px); box-shadow:0 0 0 3px #176b64,0 9px 18px color-mix(in srgb,var(--tint) 62%,transparent) }
.portraits button[aria-pressed=true] b { color:white; background:#176b64 }
.portraits button[aria-pressed=true] .happy { opacity:1 }
@media(hover:hover) {
  section .portraits button:hover { transform:translateY(-3px) }
  .portraits button:hover .happy { opacity:1 }
}
.portraits :deep(svg) { display:block; width:100%; height:100%; transform:scale(1.5); transform-origin:50% 16% }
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
