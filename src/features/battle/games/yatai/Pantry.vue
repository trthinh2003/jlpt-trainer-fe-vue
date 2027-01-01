<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { plain } from '@/shared/ruby'
import { dishes, most, type DishId, type Tray } from './dishes'
import DishPicture from './DishPicture.vue'

defineProps<{ menu: DishId[]; tray: Tray; named: boolean }>()
const emit = defineEmits<{ place: [id: DishId, step: 1 | -1] }>()
</script>

<template>
  <div class="pantry" role="group" :aria-label="tr('Món trong bếp')">
    <div v-for="(id, i) in menu" :key="id" class="slot" :class="{ on: tray[id] }">
      <button type="button" class="dish" :aria-label="plain(dishes[id].name) + (tray[id] ? ' × ' + tray[id] : '')" lang="ja" :disabled="tray[id] === most" @click="emit('place', id, 1)">
        <span class="picture"><DishPicture :dish="id" /></span>
        <span v-if="named" class="name">{{ plain(dishes[id].name) }}</span>
        <kbd aria-hidden="true">{{ i + 1 }}</kbd>
      </button>
      <template v-if="tray[id]">
        <b aria-hidden="true">{{ tray[id] }}</b>
        <button type="button" class="less" :aria-label="tr('Bớt một {0}', [plain(dishes[id].name)])" @click="emit('place', id, -1)">−</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.pantry { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; max-width:460px; margin:8px auto }
.slot { position:relative }
.pantry .dish { display:block; width:100%; height:100%; min-height:66px; padding:4px; border-radius:16px; background:#fff }
.pantry .dish:disabled { opacity:1; cursor:default }
.on .dish { background:#fff1d0; border-color:#d9902f; box-shadow:0 3px #eac27c }
.picture { display:block; height:clamp(50px,9vh,84px); padding:2px }
.name { display:block; font-size:12px; line-height:1.25; overflow-wrap:anywhere }
kbd { position:absolute; left:7px; bottom:4px; font:600 11px/1 inherit; color:#a08f86 }
b { position:absolute; right:-4px; top:-6px; min-width:27px; height:27px; display:grid; place-items:center; border-radius:14px; background:#b33345; color:#fff; font-size:16px; pointer-events:none; box-shadow:0 0 0 2px #fffdf7 }
.pantry .less { position:absolute; left:-6px; top:-8px; width:36px; min-height:36px; height:36px; padding:0; border-radius:50%; font-size:21px; line-height:1; background:#fffdf7; border:2px solid #d9902f; box-shadow:none }
@media(hover:none) { kbd { display:none } }
@media(max-height:540px) and (orientation:landscape) {
  .pantry { gap:7px; margin:7px auto }
  .pantry .dish { min-height:56px }
  .picture { height:46px }
  .name { font-size:11px }
}
</style>
