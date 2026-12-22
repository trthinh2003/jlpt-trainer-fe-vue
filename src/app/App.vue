<script setup lang="ts">
import AppHeader from './AppHeader.vue'
</script>

<template>
  <AppHeader v-if="$route.meta.section" />
  <RouterView />
</template>
