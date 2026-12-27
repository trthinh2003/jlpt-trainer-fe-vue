import { onScopeDispose, ref, shallowRef } from 'vue'
import { dashboardApi } from '@/features/dashboard/api/dashboard.api'
import { newId } from '@/shared/uuid'
import type { DishId } from './dishes'
import { createNight, type NightState } from './night'

export function useNight() {
  const level = ref(5)
  const state = shallowRef<NightState | null>(null)
  let night: ReturnType<typeof createNight> | null = null
  let uncounted = ''

  /** Makes today a study day. A lost request is sent again with the next guest. */
  async function count() {
    const id = uncounted
    if (!id) return
    try {
      await dashboardApi.recordStall(id)
      if (uncounted === id) uncounted = ''
    } catch {
      // The game goes on without it.
    }
  }
  function move(step: NightState | null | undefined) {
    if (step) state.value = step
    return step ?? null
  }

  return {
    level, state,
    open() {
      night = createNight(level.value)
      uncounted = newId()
      state.value = night.snapshot()
    },
    place: (id: DishId, step: 1 | -1) => move(night?.place(id, step)),
    serve(quick: boolean) {
      const next = move(night?.serve(quick))
      if (next?.phase === 'served') void count()
      return next
    },
    next: () => move(night?.next()),
    leave() { state.value = null },
  }
}

const speech = typeof window === 'undefined' ? undefined : window.speechSynthesis

export function useJapaneseVoice() {
  const voice = shallowRef<SpeechSynthesisVoice>()
  const speaking = ref(false)
  let current: SpeechSynthesisUtterance | undefined

  function find() {
    const voices = speech?.getVoices().filter(({ lang }) => /^ja(?:-|$)/i.test(lang)) ?? []
    voice.value = voices.find(item => item.default) ?? voices[0]
  }
  function hush() {
    if (!current) return
    current = undefined
    speaking.value = false
    speech?.cancel()
  }
  function speak(text: string) {
    if (!speech || !voice.value) return
    hush()
    const utterance = current = new SpeechSynthesisUtterance(text)
    utterance.voice = voice.value
    utterance.lang = voice.value.lang
    utterance.rate = .92
    utterance.onend = utterance.onerror = () => {
      if (current !== utterance) return
      current = undefined
      speaking.value = false
    }
    speaking.value = true
    speech.speak(utterance)
  }

  find()
  speech?.addEventListener('voiceschanged', find)
  onScopeDispose(() => {
    speech?.removeEventListener('voiceschanged', find)
    hush()
  })
  return { voice, speaking, speak, hush }
}
