import { onScopeDispose, ref, shallowRef } from 'vue'
import { getErrorMessage } from '@/shared/api/http'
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
  onScopeDispose(() => abort.abort())

  async function sow() {
    if (busy.value) return false
    busy.value = true
    error.value = ''
    try {
      const { due, others } = level.value ? await gather(level.value, abort.signal) : { due: [], others: sampleWords }
      const next = createGarden(due, others)
      if (!next) {
        error.value = `Kho N${level.value} chưa đủ từ để trồng một luống.`
        return false
      }
      garden = next
      state.value = garden.snapshot()
      return true
    } catch (e) {
      if (!abort.signal.aborted) error.value = getErrorMessage(e)
      return false
    } finally {
      busy.value = false
    }
  }

  function move(step: GardenState | null | undefined) {
    if (step) state.value = step
    return !!step
  }

  return {
    level, state, busy, error, sow,
    answer: (choice: string) => move(garden?.answer(choice)),
    next: () => move(garden?.next()),
    leave() { state.value = null },
  }
}
