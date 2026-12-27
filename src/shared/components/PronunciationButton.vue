<script lang="ts">
import { tr } from '@/shared/i18n'
import { readAloud, type Problem } from '@/shared/speech'
let hideActiveMessage: (() => void) | undefined
function explain(problem: Problem) {
  if (problem === 'unsupported') return tr('Trình duyệt này chưa hỗ trợ phát âm.')
  if (problem === 'failed') return tr('Chưa phát được âm thanh. Hãy thử lại.')
  return /Android/i.test(navigator.userAgent)
    ? tr('Máy chưa có giọng tiếng Nhật. Vào Cài đặt, tìm “Chuyển văn bản thành giọng nói” rồi tải giọng Nhật.')
    : tr('Chưa tìm thấy giọng tiếng Nhật. Hãy kiểm tra cài đặt giọng đọc rồi thử lại.')
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps<{ text: string; reading?: string | null; label?: string; guest?: string }>()
const line = computed(() => ({ text: props.text.trim(), reading: props.reading?.trim() || undefined, guest: props.guest }))
const label = computed(() => props.label ?? props.text)
const isPlaying = ref(false)
const feedback = ref('')
let stop: (() => void) | undefined
let hiding: ReturnType<typeof setTimeout> | undefined

function hide(): void {
  clearTimeout(hiding)
  feedback.value = ''
  if (hideActiveMessage === hide) hideActiveMessage = undefined
}
function show(message: string): void {
  hideActiveMessage?.()
  hideActiveMessage = hide
  feedback.value = message
  hiding = setTimeout(hide, 8000)
}

function toggleSpeech(): void {
  hideActiveMessage?.()
  if (isPlaying.value) {
    stop?.()
    return
  }
  isPlaying.value = true
  stop = readAloud(line.value, problem => {
    isPlaying.value = false
    if (problem) show(explain(problem))
  })
}

function quiet(): void {
  if (isPlaying.value) stop?.()
  hide()
}
watch([() => line.value.text, () => line.value.reading, label], quiet)
onBeforeUnmount(quiet)
</script>

<template>
  <span v-if="line.text" class="pronunciation">
    <button
      class="pronunciation-button" type="button"
      :aria-label="isPlaying ? tr('Dừng đọc {0}', [label]) : props.label ? tr('Nghe {0}', [props.label]) : tr('Nghe phát âm {0}', [text])"
      :title="isPlaying ? tr('Dừng đọc') : tr('Nghe phát âm')"
      @click="toggleSpeech"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none"
        stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <rect v-if="isPlaying" x="6" y="6" width="12" height="12" rx="2" />
        <template v-else>
          <path d="M3 9v6h4l5 4V5L7 9H3z" />
          <path d="M15.5 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" />
        </template>
      </svg>
    </button>
    <Teleport to="body">
      <p v-if="feedback" class="pronunciation-message" role="alert">{{ feedback }}</p>
    </Teleport>
  </span>
</template>

<style scoped>
.pronunciation { display: inline-flex; align-items: center; min-width: 0; }
.pronunciation-button {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid #e8dccf;
  border-radius: 8px;
  background: #fffdf8;
  color: #852229;
  cursor: pointer;
}
.pronunciation-button:hover { background: #f3eee4; }
.pronunciation-button:focus-visible { outline: 2px solid #1e2a4a; outline-offset: 2px; }
.pronunciation-message {
  position: fixed;
  z-index: 70;
  left: 50%;
  bottom: 28px;
  width: max-content;
  max-width: min(460px, calc(100vw - 28px));
  margin: 0;
  padding: 12px 18px;
  border-radius: 12px;
  background: #1e2a4a;
  color: #fffdf8;
  box-shadow: 0 8px 24px #1e2a4a40;
  font-size: .95rem;
  line-height: 1.45;
  transform: translateX(-50%);
}
@media (max-width: 860px) { .pronunciation-message { bottom: calc(78px + env(safe-area-inset-bottom)); } }
</style>
