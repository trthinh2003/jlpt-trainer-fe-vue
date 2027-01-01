import { computed } from 'vue'
import { useRoute } from 'vue-router'

/** Signing in from here comes back to the same page. */
export function useSignInLink() {
  const route = useRoute()
  return computed(() => ({ name: 'login', query: { redirect: route.fullPath } }))
}
