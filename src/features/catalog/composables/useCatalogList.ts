import { computed, onScopeDispose, ref, shallowRef, watch, type Ref } from 'vue'
import { getErrorMessage } from '@/shared/api/http'
import type { JlptLevel, PagedResult } from '@/shared/types/api'

interface CatalogListFilters {
  level: JlptLevel | ''
  page: number
  search: string
}

export function useCatalogList<T>(
  level: Ref<JlptLevel | ''>,
  fetchPage: (filters: CatalogListFilters, signal: AbortSignal) => Promise<PagedResult<T>>,
  catalogKind: () => string | undefined = () => undefined,
) {
  const searchInput = ref('')
  const search = ref('')
  const page = ref(1)
  const result = shallowRef<PagedResult<T> | null>(null)
  const loading = ref(false)
  const listError = ref('')
  const canSelectPage = computed(() => !loading.value && !listError.value && searchInput.value.trim() === search.value)
  let listRequest: AbortController | undefined

  async function load(): Promise<void> {
    listRequest?.abort()
    const request = new AbortController()
    listRequest = request
    loading.value = true
    listError.value = ''
    try {
      const data = await fetchPage({ level: level.value, page: page.value, search: search.value }, request.signal)
      if (request.signal.aborted) return
      const lastPage = Math.max(1, data.totalPages)
      if (page.value > lastPage) page.value = lastPage
      else result.value = data
    } catch (error) {
      if (!request.signal.aborted) listError.value = getErrorMessage(error)
    } finally {
      if (!request.signal.aborted) loading.value = false
    }
  }

  function setSearch(value: string): void {
    searchInput.value = value
    search.value = value.trim()
  }

  function clearSearch(): void {
    setSearch('')
  }

  watch(searchInput, (value, _, onCleanup) => {
    const timer = setTimeout(() => { search.value = value.trim() }, 250)
    onCleanup(() => clearTimeout(timer))
  })
  watch(catalogKind, () => {
    result.value = null
    clearSearch()
  })
  watch([catalogKind, level, search], () => { page.value = 1 })
  watch([catalogKind, level, search, page], () => { void load() }, { immediate: true })
  onScopeDispose(() => listRequest?.abort())

  return { searchInput, search, page, result, loading, listError, canSelectPage, setSearch, clearSearch, load }
}
