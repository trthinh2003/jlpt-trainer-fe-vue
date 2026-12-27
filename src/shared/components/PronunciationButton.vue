<script lang="ts">
import { tr } from '@/shared/i18n'
import { japaneseVoices, sayInJapanese, speech } from '@/shared/speech'
let stopActiveSpeech: (() => void) | undefined
let lastVoiceUri: string | undefined
let hideActiveMessage: (() => void) | undefined
const missingErrors = ['language-unavailable', 'voice-unavailable', 'synthesis-unavailable']
const missingVoice = () => /Android/i.test(navigator.userAgent)
  ? tr('Máy chưa có giọng tiếng Nhật. Vào Cài đặt, tìm “Chuyển văn bản thành giọng nói” rồi tải giọng Nhật.')
  : tr('Chưa tìm thấy giọng tiếng Nhật. Hãy kiểm tra cài đặt giọng đọc rồi thử lại.')
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps<{ text: string; reading?: string | null; label?: string }>()
const spokenText = computed(() => props.reading?.trim() || props.text.trim())
const label = computed(() => props.label ?? props.text)
const isPlaying = ref(false)
const feedback = ref('')
let stopOwnSpeech: (() => void) | undefined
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
  if (stopOwnSpeech) {
    stopOwnSpeech()
    return
  }
  if (!speech || typeof SpeechSynthesisUtterance === 'undefined') {
    show(tr('Trình duyệt này chưa hỗ trợ phát âm.'))
    return
  }

  const voices = japaneseVoices()
  const lastVoiceIndex = voices.findIndex(voice => voice.voiceURI === lastVoiceUri)
  const voice = lastVoiceIndex < 0
    ? voices.find(item => item.default) ?? voices[0]
    : voices[(lastVoiceIndex + 1) % voices.length]
  if (!voice && speech.getVoices().length) {
    show(missingVoice())
    return
  }

  stopActiveSpeech?.()
  const utterance = sayInJapanese(spokenText.value, voice)
  // An empty list may still be loading. Try anyway, and give up when nothing is heard.
  const silence = voice ? undefined : setTimeout(() => {
    stop()
    show(missingVoice())
  }, 4000)
  utterance.onstart = () => clearTimeout(silence)
  function clearPlayback(): void {
    clearTimeout(silence)
    stopActiveSpeech = undefined
    stopOwnSpeech = undefined
    isPlaying.value = false
  }
  function stop(): void {
    clearPlayback()
    speech?.cancel()
  }
  function finish(error?: SpeechSynthesisErrorEvent): void {
    if (stopOwnSpeech !== stop) return
    clearPlayback()
    if (error && error.error !== 'canceled' && error.error !== 'interrupted') {
      show(missingErrors.includes(error.error) ? missingVoice() : tr('Chưa phát được âm thanh. Hãy thử lại.'))
    }
  }
  utterance.onend = () => finish()
  utterance.onerror = finish
  stopActiveSpeech = stop
  stopOwnSpeech = stop
  isPlaying.value = true
  lastVoiceUri = voice?.voiceURI
  speech.speak(utterance)
}

watch([spokenText, label], () => {
  stopOwnSpeech?.()
  hide()
})
onBeforeUnmount(() => {
  stopOwnSpeech?.()
  hide()
})
</script>

<template>
  <span v-if="spokenText" class="pronunciation">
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
