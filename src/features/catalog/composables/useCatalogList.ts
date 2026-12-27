import { computed, ref, shallowRef, toRefs, watch, type Ref } from 'vue'
import { useRequest } from '@/shared/api/useRequest'
import { keepPlace, pageSize } from '@/shared/pageSize'
import type { JlptLevel, PagedResult } from '@/shared/types/api'

interface CatalogListFilters {
  level: JlptLevel | ''
  page: number
  pageSize: number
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
  const request = useRequest()
  const { loading, error: listError } = toRefs(request)
  const canSelectPage = computed(() => !loading.value && !listError.value && searchInput.value.trim() === search.value)

  function load(): Promise<void> {
    const filters = { level: level.value, page: page.value, pageSize: pageSize.value, search: search.value }
    return request.run((signal) => fetchPage(filters, signal), (data) => {
      const lastPage = Math.max(1, data.totalPages)
      if (page.value > lastPage) page.value = lastPage
      else result.value = data
    })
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
  keepPlace(page)
  watch([catalogKind, level, search, page, pageSize], () => { void load() }, { immediate: true })

  return { searchInput, search, page, result, loading, listError, canSelectPage, setSearch, clearSearch, load }
}
