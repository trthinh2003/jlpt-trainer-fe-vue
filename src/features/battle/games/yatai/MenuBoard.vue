<script setup lang="ts">
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import { tr } from '@/shared/i18n'
import { meaningOf } from '@/features/path/text'
import { kana, plain } from '@/shared/ruby'
import { called, count, dishes, type DishId } from './dishes'
import DishPicture from './DishPicture.vue'
import RubyText from '@/shared/components/RubyText.vue'

defineProps<{ menu: DishId[] }>()
</script>

<template>
  <ul :aria-label="tr('Thực đơn đêm nay')">
    <li v-for="id in menu" :key="id">
      <span class="picture"><DishPicture :dish="id" /></span>
      <span class="name">
        <b><RubyText :text="dishes[id].name" /></b>
        <small>{{ meaningOf(called(id)) }}</small>
        <small class="counts" lang="ja"><span v-for="n in 3" :key="n">{{ kana(count(id, n)) }}</span></small>
      </span>
      <PronunciationButton :text="plain(dishes[id].name)" />
    </li>
  </ul>
</template>

<style scoped>
ul { display:grid; grid-template-columns:repeat(auto-fill,minmax(230px,1fr)); gap:8px; margin:8px 0 12px; padding:0; list-style:none; text-align:left }
li { display:flex; align-items:center; gap:10px; padding:6px 8px; border:1px solid #ecdcc4; border-radius:14px; background:#fffaf0 }
.picture { flex:none; width:52px; height:52px }
.name { flex:1; min-width:0; color:#302643 }
b { display:block; font-size:17px; line-height:1.7 }
small { display:block; font-size:13px; color:#694e50 }
.counts { display:flex; flex-wrap:wrap; gap:0 10px; color:#8a3b2b }
</style>
