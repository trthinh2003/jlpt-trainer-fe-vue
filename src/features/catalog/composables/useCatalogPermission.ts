import { computed, ref } from 'vue'
import { authApi } from '@/features/auth/api/auth.api'
import { useSession } from '@/features/auth/store/session'
import { useRequest } from '@/shared/api/useRequest'

export function useCatalogPermission() {
  const { isAuthenticated } = useSession()
  const granted = ref(false)
  const canManageCatalog = computed(() => isAuthenticated.value && granted.value)
  const account = useRequest()
  const permissionError = computed(() => account.error !== '')

  function loadCatalogPermission(): Promise<void> {
    return account.run((signal) => authApi.getCurrentAccount(signal),
      (found) => { granted.value = found.canManageCatalog },
      () => { granted.value = false })
  }

  function refreshAfterForbidden(): void {
    granted.value = false
    void loadCatalogPermission()
  }

  if (isAuthenticated.value) void loadCatalogPermission()
  return { canManageCatalog, permissionError, loadCatalogPermission, refreshAfterForbidden }
}
