import { tr } from '@/shared/i18n'
import { onScopeDispose, ref } from 'vue'
import { reviewApi } from '@/features/review/api/review.api'
import { getErrorMessage } from '@/shared/api/http'
import { CardType } from '@/shared/types/api'

/** Picks words from a result list and adds them to the learner's review deck. */
export function useAddToReview() {
  const selected = ref(new Set<string>())
  const statuses = ref<Record<string, string>>({})
  const saving = ref(false)
  const error = ref('')
  const abort = new AbortController()
  onScopeDispose(() => abort.abort())

  function toggle(id: string) {
    if (!selected.value.delete(id)) selected.value.add(id)
  }

  async function save() {
    if (!selected.value.size || saving.value) return
    saving.value = true
    error.value = ''
    try {
      const response = await reviewApi.addBatch(CardType.Vocab, [...selected.value], abort.signal)
      for (const id of response.addedIds) statuses.value[id] = tr('Đã thêm')
      for (const id of response.alreadyAddedIds) statuses.value[id] = tr('Đã có trong bộ ôn')
      for (const id of response.missingIds) statuses.value[id] = tr('Đã gỡ khỏi kho')
      selected.value.clear()
    } catch (e) {
      error.value = getErrorMessage(e)
    } finally {
      saving.value = false
    }
  }
  return { selected, statuses, saving, error, toggle, save }
}
