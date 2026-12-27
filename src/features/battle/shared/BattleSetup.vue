<script setup lang="ts">
import { tr } from '@/shared/i18n'
withDefaults(defineProps<{ busy: boolean; label: string; levels?: number[] }>(), { levels: () => [5, 4, 3, 0] })
const level = defineModel<number>('level', { required: true })
const dueOnly = defineModel<boolean>('dueOnly')
const emit = defineEmits<{ start: []; change: [] }>()

function pick(value: number) {
  level.value = value
  if (!value) dueOnly.value = false
  emit('change')
}
</script>

<template>
  <div class="setup">
    <div class="levels" role="group" :aria-label="tr('Chọn cấp từ vựng')">
      <button v-for="n in levels" :key="n" :disabled="busy" :aria-pressed="level===n" @click="pick(n)">{{ n ? 'N'+n : tr('Mẫu') }}</button>
    </div>
    <slot>
      <label v-if="level" class="due">
        <input v-model="dueOnly" type="checkbox" :disabled="busy" @change="emit('change')">
        {{ tr('Chỉ chơi bằng thẻ đến hạn') }}
      </label>
      <small v-if="dueOnly">{{ tr('Tối đa 14 thẻ từ vựng N') }}{{ level }}{{ tr('. Chơi không thay đổi lịch ôn.') }}</small>
      <small v-else>{{ level ? tr('Lấy từ trong kho và lưu kết quả cá nhân') : tr('16 từ có sẵn · Không lưu kết quả') }}</small>
    </slot>
    <p class="rotate">{{ tr('Xoay ngang điện thoại để thấy sân rộng hơn.') }}</p>
    <button class="start" :disabled="busy" @click="emit('start')">{{ busy ? tr('Đang tải…') : label }}</button>
  </div>
</template>

<style scoped>
.setup .levels { display:grid; grid-auto-flow:column; grid-auto-columns:1fr; gap:6px; margin:12px auto 6px; max-width:390px }
.setup .levels button { min-height:44px }
.setup .levels button[aria-pressed=true] { background:#302643; color:white }
small { display:block }
.due { display:flex; align-items:center; justify-content:center; gap:8px; min-height:44px; cursor:pointer }
.due input { width:19px; height:19px; accent-color:#126251 }
.setup .start { width:min(260px,100%); color:white; background:#b33345; margin:10px auto }
</style>
