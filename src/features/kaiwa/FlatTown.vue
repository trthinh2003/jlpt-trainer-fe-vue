<script setup lang="ts">
import { say } from '@/features/path/text'
import RubyText from '@/shared/components/RubyText.vue'
import { tr } from '@/shared/i18n'
import { cast, type PersonId } from './cast'
import { picture } from './pictures'
import type { PlaceId } from './places'
import type { Talk } from './talks'

defineProps<{ place: PlaceId; talks: Talk[]; talking: PersonId | null; met: PersonId[] }>()
defineEmits<{ reach: [id: PersonId] }>()
</script>

<template>
  <div class="flat" :class="{ talking }">
    <img class="street" :src="picture(`${place}-road`)" alt="">
    <img v-if="talking" class="partner" :src="picture(talking)" width="384" height="384" alt="">
    <ul v-else :aria-label="tr('Người trong phố')">
      <li v-for="{ who, task } in talks" :key="who">
        <button type="button" :class="{ met: met.includes(who) }" @click="$emit('reach', who)">
          <img :src="picture(who)" width="384" height="384" alt="">
          <b><RubyText :text="cast[who].name" /></b>
          <span>{{ met.includes(who) ? tr('Đã nói chuyện') : say(task) }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.flat { position:absolute; inset:0; overflow:auto; background:#a5d8fb }
.street { position:fixed; inset:0; width:100%; height:100%; object-fit:cover }
.talking .street { filter:blur(3px) }
ul { position:relative; display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:12px; max-width:1040px; margin:auto; padding:84px 16px 24px; list-style:none }
button { display:grid; justify-items:center; align-content:start; gap:2px; width:100%; height:100%; padding:8px 10px 14px; border:0; border-radius:20px; background:#fffcf6f2; color:#2a2340; line-height:1.35; box-shadow:0 6px 18px #1a123f38 }
button img { width:100%; max-width:190px; height:auto }
button b { font-size:17px; line-height:1.9 }
.met { background:#e2f4ecf5; color:#0d5a4b }
button:focus-visible { outline:3px solid #ffcf55; outline-offset:2px }
.partner { position:absolute; left:50%; top:64px; width:min(52svh,86vw,460px); height:auto; transform:translateX(-50%) }
@media(hover:hover) { button:hover { background:white } }
@media(max-height:560px) and (orientation:landscape) { .partner { left:24% } }
</style>
