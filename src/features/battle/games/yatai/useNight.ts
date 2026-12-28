import { computed, onScopeDispose, ref, shallowRef } from 'vue'
import { dashboardApi } from '@/features/dashboard/api/dashboard.api'
import { recordedVoices } from '@/shared/recordings'
import { japaneseVoices, type Problem, readAloud, watchVoices } from '@/shared/speech'
import { newId } from '@/shared/uuid'
import type { DishId } from './dishes'
import { type GuestName, guestNames } from './guests'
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

/** Guests speak with their own recorded voice, or with a Japanese voice of the device. */
export function useGuestVoice() {
  const device = ref(false)
  const speaking = ref(false)
  let hush = () => {}
  const canSpeak = (guest: GuestName) => device.value || recordedVoices.value.has(guest)

  onScopeDispose(watchVoices(() => { device.value = japaneseVoices().length > 0 }))
  onScopeDispose(() => hush())
  return {
    voiced: computed(() => guestNames.some(canSpeak)),
    canSpeak,
    speaking,
    speak(guest: GuestName, text: string, failed?: (problem: Problem) => void) {
      hush()
      speaking.value = true
      hush = readAloud({ text, guest }, (problem) => {
        speaking.value = false
        if (problem) failed?.(problem)
      })
    },
    hush: () => hush(),
  }
}
