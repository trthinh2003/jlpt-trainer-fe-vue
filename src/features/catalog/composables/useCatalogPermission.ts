import { computed, ref } from 'vue'
import { authApi } from '@/features/auth/api/auth.api'
import { useRequest } from '@/shared/api/useRequest'

export function useCatalogPermission() {
  const canManageCatalog = ref(false)
  const account = useRequest()
  const permissionError = computed(() => account.error !== '')

  function loadCatalogPermission(): Promise<void> {
    return account.run((signal) => authApi.getCurrentAccount(signal),
      (found) => { canManageCatalog.value = found.canManageCatalog },
      () => { canManageCatalog.value = false })
  }

  function refreshAfterForbidden(): void {
    canManageCatalog.value = false
    void loadCatalogPermission()
  }

  void loadCatalogPermission()
  return { canManageCatalog, permissionError, loadCatalogPermission, refreshAfterForbidden }
}
