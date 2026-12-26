<script setup lang="ts">
import { isBoy, type Hero, type Look } from '../../logic/avatars'
import Fighter from '../Fighter.vue'
import Hina from '../Hina.vue'
import Boy from './Boy.vue'
import Mochi from './Mochi.vue'
import Spirit from './Spirit.vue'

defineProps<{ hero: Hero; look: Look; attacking?: boolean; hurt?: boolean }>()
</script>

<template>
  <Hina v-if="hero==='Hina'" :attacking="!!attacking" :look="look" :hurt="!!hurt" />
  <Fighter v-else-if="hero==='Mikan'" :rabbit="false" :look="look" :attacking="attacking" :hurt="hurt" />
  <Mochi v-else-if="hero==='Mochi'" :look="look" :attacking="!!attacking" :hurt="!!hurt" />
  <Boy v-else-if="isBoy(hero)" :name="hero" :look="look" :attacking="!!attacking" :hurt="!!hurt" />
  <Spirit v-else :name="hero" :attacking="!!attacking" :look="look" :hurt="!!hurt" />
</template>
