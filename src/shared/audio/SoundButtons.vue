<script setup lang="ts">
import { tr } from '@/shared/i18n'
import ToolButton from '@/shared/components/ToolButton.vue'
import type { GameSound } from './useGameSound'

const props = defineProps<{ sound: GameSound }>()
const { effects, music, toggleEffects, toggleMusic } = props.sound
</script>

<template>
  <ToolButton :icon="effects ? 'sound' : 'silent'" :label="tr('Âm thanh')" :pressed="effects" @click="toggleEffects" />
  <ToolButton icon="music" :label="tr('Nhạc nền')" :pressed="music" @click="toggleMusic" />
</template>
