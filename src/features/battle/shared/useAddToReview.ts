import { tr } from '@/shared/i18n'
import { ref, toRefs } from 'vue'
import { reviewApi } from '@/features/review/api/review.api'
import { useRequest } from '@/shared/api/useRequest'
import { CardType } from '@/shared/types/api'

/** Picks words from a result list and adds them to the learner's review deck. */
export function useAddToReview() {
  const selected = ref(new Set<string>())
  const statuses = ref<Record<string, string>>({})
  const request = useRequest()
  const { loading: saving, error } = toRefs(request)

  function toggle(id: string) {
    if (!selected.value.delete(id)) selected.value.add(id)
  }

  async function save() {
    if (!selected.value.size || request.loading) return
    await request.run((signal) => reviewApi.addBatch(CardType.Vocab, [...selected.value], signal), (response) => {
      for (const id of response.addedIds) statuses.value[id] = tr('Đã thêm')
      for (const id of response.alreadyAddedIds) statuses.value[id] = tr('Đã có trong bộ ôn')
      for (const id of response.missingIds) statuses.value[id] = tr('Đã gỡ khỏi kho')
      selected.value.clear()
    })
  }

  return { selected, statuses, saving, error, toggle, save }
}
