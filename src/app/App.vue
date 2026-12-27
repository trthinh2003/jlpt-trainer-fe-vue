<script setup lang="ts">
import AppHeader from './AppHeader.vue'
import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { tr } from '@/shared/i18n'

const route = useRoute()
watchEffect(() => {
  document.title = route.meta.title ? `${tr(route.meta.title)} · JLPT Trainer` : 'JLPT Trainer'
})
</script>

<template>
  <AppHeader v-if="$route.meta.section" />
  <RouterView />
</template>
