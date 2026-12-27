<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { pageSize, pageSizes } from '@/shared/pageSize'
</script>

<template>
  <label for="page-size">{{ tr('Mỗi trang') }}</label>
  <select id="page-size" v-model="pageSize">
    <option v-for="size in pageSizes" :key="size" :value="size">{{ size }}</option>
  </select>
</template>

<style scoped>
#page-size { min-width: 60px; }
</style>
