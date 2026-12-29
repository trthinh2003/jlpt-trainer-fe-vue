<script setup lang="ts">

const paths = {
  sound: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11',
  silent: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9.5l5 5M20.5 9.5l-5 5',
  music: 'M9 17.5V6l10-2v11.5M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  calm: 'M3 8.5h10.5a2.8 2.8 0 1 0-2.7-3.5M3 12.5h15a2.8 2.8 0 1 1-2.7 3.5M3 16.5h7.5a2.3 2.3 0 1 1-2.2 2.9',
  wheel: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM3.2 10.5l6.3 1M20.8 10.5l-6.3 1M12 14.5V21',
}
defineProps<{ icon: keyof typeof paths; label: string; pressed: boolean; text?: boolean }>()
</script>

<template>
  <button type="button" class="tool" :aria-label="label" :title="label" :aria-pressed="pressed">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="paths[icon]" /></svg>
    <span v-if="text">{{ label }}</span>
  </button>
</template>

<style scoped>
.tool { display:inline-flex; align-items:center; justify-content:center; gap:6px; min-width:44px }
svg { flex:none; width:21px; height:21px; fill:none; stroke:currentColor; stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round }
@media(max-width:760px), (max-height:540px) { span { display:none } }
</style>
