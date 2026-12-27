<script setup lang="ts">
import { onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { language, meaningLanguage, meaningPreference, tr } from '@/shared/i18n'

const open = ref(false)
const root = useTemplateRef('root')
const button = useTemplateRef('button')

function dismiss(event: Event) {
  if (!root.value?.contains(event.target as Node)) open.value = false
}
function escape() {
  open.value = false
  button.value?.focus()
}
function cleanup() {
  document.removeEventListener('pointerdown', dismiss)
  document.removeEventListener('focusin', dismiss)
}
watch(open, visible => {
  if (!visible) return cleanup()
  document.addEventListener('pointerdown', dismiss)
  document.addEventListener('focusin', dismiss)
})
onBeforeUnmount(cleanup)
</script>

<template>
  <div ref="root" class="languages" @keydown.esc="escape">
    <button ref="button" type="button" :aria-label="tr('Tùy chọn ngôn ngữ')" :title="tr('Ngôn ngữ')"
      :aria-expanded="open" @click="open = !open">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-width="1.6">
        <circle cx="12" cy="12" r="10" />
        <ellipse cx="12" cy="12" rx="4.5" ry="10" />
        <path d="M2 12h20" />
      </svg>
      {{ language.toUpperCase() }}
    </button>
    <div v-if="open" class="preferences">
      <label>{{ tr('Giao diện') }}
        <select v-model="language">
          <option value="vi" lang="vi">Tiếng Việt</option>
          <option value="en" lang="en">English</option>
        </select>
      </label>
      <label>{{ tr('Nghĩa thẻ') }}
        <select v-model="meaningPreference">
          <option value="auto">{{ tr('Theo giao diện') }}</option>
          <option value="vi" lang="vi">Tiếng Việt</option>
          <option value="en" lang="en">English</option>
          <option value="both">{{ tr('Song ngữ') }}</option>
        </select>
      </label>
      <small v-if="meaningLanguage !== 'vi'">{{ tr('Khi chưa có bản dịch, bạn sẽ thấy nghĩa gốc.') }}</small>
    </div>
  </div>
</template>

<style scoped>
.languages { position: relative; color: #1e2a4a; font: 700 14px Nunito, sans-serif; }
button { display: flex; align-items: center; gap: 6px; min-height: 40px; padding: 6px 12px; color: inherit; background: #faf8f2; border: 1px solid #cbbfae; border-radius: 22px; }
button:hover, button[aria-expanded=true] { color: #b7282e; border-color: currentColor; }
.preferences { position: absolute; right: 0; top: calc(100% + 6px); width: min(240px, 80vw); z-index: 30; padding: 16px; background: #fffdf8; border-radius: 12px; border: 1px solid #d9d2c4; box-shadow: 0 10px 28px #1e2a4a22; }
label { display: grid; gap: 5px; text-align: left; }
label + label { margin-top: 12px; }
small { display: block; margin-top: 10px; text-align: left; font-weight: 400; color: #514c41; }
select { padding: 8px; background: white; color: inherit; font-size: 16px; border: 1px solid #b9b4aa; border-radius: 6px; min-width: 0; width: 100%; }
.auth-card .languages { position: absolute; left: 20px; top: -20px; }
.auth-card .preferences { left: 0; right: auto; }
</style>
