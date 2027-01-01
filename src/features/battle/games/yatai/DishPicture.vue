<script setup lang="ts">
import { computed } from 'vue'
import { picture, sizeOf } from './art'
import { plain } from '@/shared/ruby'
import { dishes, type DishId } from './dishes'

const props = defineProps<{ dish: DishId }>()
const source = computed(() => picture(props.dish))
</script>

<template>
  <img v-if="source" :src="source" alt="" width="256" height="256" draggable="false" :style="{ transform:`scale(${sizeOf(dish)})` }">
  <span v-else lang="ja">{{ plain(dishes[dish].name) }}</span>
</template>

<style scoped>
img { display:block; width:100%; height:100%; object-fit:contain; transform-origin:50% 92%; user-select:none }
span { display:grid; place-items:center; height:100%; font-size:13px; line-height:1.2 }
</style>
