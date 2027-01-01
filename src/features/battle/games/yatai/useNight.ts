import { ref, shallowRef } from 'vue'
import { dashboardApi } from '@/features/dashboard/api/dashboard.api'
import { phrases } from '@/shared/recordings'
import { usePersonVoice } from '@/shared/usePersonVoice'
import { newId } from '@/shared/uuid'
import type { DishId } from './dishes'
import { guestNames } from './guests'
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

/** Orders are put together from the same phrases, so each phrase is a clip. */
export const useGuestVoice = () => usePersonVoice(guestNames, { cut: phrases })
