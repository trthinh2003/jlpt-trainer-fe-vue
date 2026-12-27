import { tr } from '@/shared/i18n'
import { onScopeDispose, ref, shallowRef } from 'vue'
import { dashboardApi } from '@/features/dashboard/api/dashboard.api'
import { getErrorMessage } from '@/shared/api/http'
import { newId } from '@/shared/uuid'
import { sampleWords } from '../../shared/battle'
import { createGarden, type GardenState } from './garden'
import { gather } from './gather'

export function useGarden() {
  const level = ref(5)
  const state = shallowRef<GardenState | null>(null)
  const busy = ref(false)
  const error = ref('')
  const abort = new AbortController()
  let garden: ReturnType<typeof createGarden> = null
  let uncounted = ''
  onScopeDispose(() => abort.abort())

  async function sow() {
    if (busy.value) return false
    busy.value = true
    error.value = ''
    try {
      const { due, others } = level.value ? await gather(level.value, abort.signal) : { due: [], others: sampleWords }
      const next = createGarden(due, others)
      if (!next) {
        error.value = tr('Kho N{0} chưa đủ từ để trồng một luống.', [level.value])
        return false
      }
      garden = next
      uncounted = level.value ? newId() : ''
      state.value = garden.snapshot()
      return true
    } catch (e) {
      if (!abort.signal.aborted) error.value = getErrorMessage(e)
      return false
    } finally {
      busy.value = false
    }
  }

  /** Makes today a study day. A lost request is sent again with the next answer. */
  async function count() {
    const id = uncounted
    if (!id) return
    try {
      await dashboardApi.recordGarden(id)
      if (uncounted === id) uncounted = ''
    } catch {
      // The game goes on without it.
    }
  }

  function move(step: GardenState | null | undefined) {
    if (step) state.value = step
    return !!step
  }

  return {
    level, state, busy, error, sow,
    answer(choice: string) {
      const accepted = move(garden?.answer(choice))
      if (accepted) void count()
      return accepted
    },
    next: () => move(garden?.next()),
    leave() { state.value = null },
  }
}
