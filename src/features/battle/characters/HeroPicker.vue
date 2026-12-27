<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { heroes, presets, type Avatar } from './avatars'
import { usePortraits } from './usePortraits'
import Wardrobe from './Wardrobe.vue'
import HeroSprite from './flat/HeroSprite.vue'

const avatar = defineModel<Avatar>({ required:true })
const { images, flat, broken } = usePortraits(() => avatar.value)
</script>

<template>
  <section :aria-label="tr('Nhân vật')">
    <div class="portraits" role="group" :aria-label="tr('Chọn nhân vật')">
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
</style>
