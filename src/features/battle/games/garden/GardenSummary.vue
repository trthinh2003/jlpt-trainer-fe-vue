<script setup lang="ts">
import { gloss } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { computed } from 'vue'
import { useAddToReview } from '../../shared/useAddToReview'
import type { Plant } from './garden'

const props = defineProps<{ bed: Plant[] }>()
const { selected, statuses, saving, error, toggle, save } = useAddToReview()
const recalled = computed(() => props.bed.filter(plant => !plant.slips).length)
const due = computed(() => props.bed.filter(plant => plant.due).length)
</script>

<template>
  <section :aria-label="tr('Kết quả luống hoa')">
    <p>{{ tr('Nhớ ngay') }} <b>{{ recalled }}/{{ bed.length }}</b> {{ tr('từ. Chạm vào hoa để xem lại.') }}</p>
    <ul>
      <li v-for="plant in bed" :key="plant.word">
        <span class="word"><strong lang="ja">{{ plant.word }}</strong><small v-if="plant.reading !== plant.word" lang="ja">{{ plant.reading }}</small></span>
        <span class="meaning">{{ gloss(plant.meaning, plant.word) }}<small>{{ plant.slips ? tr('Sai ') + plant.slips + tr(' lần') : tr('Nhớ ngay') }}</small></span>
        <small v-if="plant.due" class="state">{{ tr('Đến hạn ôn') }}</small>
        <small v-else-if="statuses[plant.id]" class="state" role="status">{{ statuses[plant.id] }}</small>
        <label v-else-if="plant.id">
          <input type="checkbox" :checked="selected.has(plant.id)" :disabled="saving" :aria-label="tr('Chọn ôn ') + plant.word" @change="toggle(plant.id)"> {{ tr('Chọn') }}
        </label>
      </li>
    </ul>
    <p v-if="error" role="alert">{{ error }}</p>
    <button v-if="selected.size" class="save" :disabled="saving" @click="save">{{ saving ? tr('Đang thêm…') : tr('Thêm vào bộ ôn (') + selected.size + ')' }}</button>
    <RouterLink v-if="due || Object.keys(statuses).length" :to="{ name:'review' }">{{ due ? tr('Ôn ') + due + tr(' thẻ đến hạn') : tr('Mở bộ ôn') }}</RouterLink>
  </section>
</template>

<style scoped>
section { max-width:520px; margin:0 auto }
p { margin:4px 0 10px }
b { color:#126251 }
ul { padding:0; margin:0; list-style:none }
li { display:flex; align-items:center; gap:12px; text-align:left; padding:7px 0; border-top:1px solid #eee4d6 }
.word { min-width:72px; max-width:38%; text-align:center; overflow-wrap:anywhere }
strong { font-size:22px; line-height:1.2 }
small { display:block; color:#694e50; font-size:13px }
.meaning { flex:1; min-width:0; overflow-wrap:anywhere; font-weight:700 }
.meaning small { font-weight:400 }
.state { max-width:32%; text-align:right }
label { display:flex; align-items:center; gap:4px; min-height:44px; font-size:14px; cursor:pointer }
input { width:19px; height:19px; accent-color:#126251 }
.save { width:100%; margin:8px 0 }
a { display:inline-block; padding:12px; color:#126251 }
</style>
