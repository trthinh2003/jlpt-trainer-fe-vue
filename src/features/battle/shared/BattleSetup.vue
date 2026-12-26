<script setup lang="ts">
defineProps<{ busy: boolean; label: string }>()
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
    <div class="levels" role="group" aria-label="Chọn cấp từ vựng">
      <button v-for="n in [5,4,3,0]" :key="n" :disabled="busy" :aria-pressed="level===n" @click="pick(n)">{{ n ? 'N'+n : 'Mẫu' }}</button>
    </div>
    <slot>
      <label v-if="level" class="due">
        <input v-model="dueOnly" type="checkbox" :disabled="busy" @change="emit('change')">
        Chỉ chơi bằng thẻ đến hạn
      </label>
      <small v-if="dueOnly">Tối đa 14 thẻ từ vựng N{{ level }}. Chơi không thay đổi lịch ôn.</small>
      <small v-else>{{ level ? 'Lấy từ trong kho và lưu kết quả cá nhân' : '16 từ có sẵn · Không lưu kết quả' }}</small>
    </slot>
    <p class="rotate">Xoay ngang điện thoại để thấy sân rộng hơn.</p>
    <button class="start" :disabled="busy" @click="emit('start')">{{ busy ? 'Đang tải…' : label }}</button>
  </div>
</template>

<style scoped>
.setup .levels { display:grid; grid-template-columns:repeat(4,1fr); gap:6px; margin:12px auto 6px; max-width:390px }
.setup .levels button { min-height:44px }
.setup .levels button[aria-pressed=true] { background:#302643; color:white }
small { display:block }
.due { display:flex; align-items:center; justify-content:center; gap:8px; min-height:44px; cursor:pointer }
.due input { width:19px; height:19px; accent-color:#126251 }
.setup .start { width:min(260px,100%); color:white; background:#b33345; margin:10px auto }
</style>
