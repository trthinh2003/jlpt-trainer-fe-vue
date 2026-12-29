<script setup lang="ts">
import { tr } from '@/shared/i18n'
import type { TrackName } from './trackNames'

const track = defineModel<TrackName>({ required: true })
const tracks: { name: TrackName; title: string; sky: string; land: string; icon: string }[] = [
  { name: 'satoyama', get title() { return tr('Làng quê xanh') }, sky: '#5db8f5,#dff4ff', land: '#8fd06a', icon: '🌳' },
  { name: 'sakura', get title() { return tr('Bờ biển hoa đào') }, sky: '#4eaef2,#ffdbe8', land: '#56c6e8', icon: '🌸' },
  { name: 'neon', get title() { return tr('Phố đêm') }, sky: '#141136,#7a3f9c', land: '#3a3567', icon: '🌃' },
  { name: 'momiji', get title() { return tr('Núi lá đỏ') }, sky: '#7763b8,#ffb08c', land: '#e08a4c', icon: '🍁' },
]
</script>

<template>
  <div class="tracks" role="group" :aria-label="tr('Chọn đường đua')">
    <button v-for="item in tracks" :key="item.name" type="button" :aria-pressed="track === item.name"
      :style="{ '--sky': `linear-gradient(${item.sky})`, '--land': item.land }" @click="track = item.name">
      <span aria-hidden="true">{{ item.icon }}</span>{{ item.title }}
    </button>
  </div>
</template>

<style scoped>
.tracks { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; max-width:640px; margin:12px auto }
.tracks button { display:grid; justify-items:center; gap:5px; padding:0 4px 8px; overflow:hidden; font-size:14px; line-height:1.2 }
.tracks span {
  width:calc(100% + 8px); height:54px; display:grid; place-content:center; font-size:26px;
  background:linear-gradient(100deg,transparent 40%,#6d6786 40.5% 59.5%,transparent 60%) bottom/100% 38% no-repeat,linear-gradient(var(--land),var(--land)) bottom/100% 38% no-repeat,var(--sky);
}
.tracks button[aria-pressed=true] { box-shadow:0 0 0 3px #147269; background:#def6ef; color:#105f54 }
@media(max-width:480px) { .tracks { grid-template-columns:repeat(2,minmax(0,1fr)) } }
</style>
