<script setup lang="ts">
import type { Hero, Look } from '../../logic/avatars'
import Fighter from '../Fighter.vue'
import Hina from '../Hina.vue'
import Spirit from './Spirit.vue'

defineProps<{ hero: Hero; look: Look; attacking?: boolean; hurt?: boolean }>()
</script>

<template>
  <Hina v-if="hero==='Hina'" :attacking="!!attacking" :look="look" :hurt="!!hurt" />
  <Fighter v-else-if="hero==='Mikan'" :rabbit="false" :look="look" :attacking="attacking" :hurt="hurt" />
  <Spirit v-else :name="hero" :attacking="!!attacking" :look="look" :hurt="!!hurt" />
</template>
