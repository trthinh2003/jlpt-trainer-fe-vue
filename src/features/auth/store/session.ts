import { computed, readonly, shallowRef } from 'vue'
import type { AuthResult } from '../types'

const TOKEN_KEY = 'jlpt_token'
const USER_KEY = 'jlpt_user'

function clearStoredSession(): void {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {
    // The current session is managed in memory when storage is unavailable.
  }
}

function parseUser(raw: string): AuthResult | null {
  const user: unknown = JSON.parse(raw)
  return typeof user === 'object' && user !== null &&
    'token' in user && typeof user.token === 'string' &&
    'userId' in user && 'email' in user && 'displayName' in user
    ? user as AuthResult : null
}

function readSession(): AuthResult | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    const raw = localStorage.getItem(USER_KEY)
    if (!token || !raw) return null

    const user = parseUser(raw)
    if (user?.token !== token) {
      clearStoredSession()
      return null
    }
    return user
  } catch {
    clearStoredSession()
    return null
  }
}

const currentUser = shallowRef<AuthResult | null>(readSession())
export const isAuthenticated = computed(() => currentUser.value !== null)

export function useSession() {
  return { currentUser: readonly(currentUser), isAuthenticated }
}

export function getToken(): string | null {
  return currentUser.value?.token ?? null
}

export function setSession(result: AuthResult): void {
  currentUser.value = result
  try {
    localStorage.setItem(TOKEN_KEY, result.token)
    localStorage.setItem(USER_KEY, JSON.stringify(result))
  } catch {
    clearStoredSession()
  }
}

export function clearSession(): void {
  const token = getToken()
  currentUser.value = null
  try {
    // Another tab may already have saved a newer session.
    const stored = localStorage.getItem(TOKEN_KEY)
    if (stored && token && stored !== token) return
  } catch {
    return
  }
  clearStoredSession()
}

/** Applies a session change made by another tab. The user entry is written last, so it carries the whole session. */
export function applyStoredSession(
  { key, newValue }: Pick<StorageEvent, 'key' | 'newValue'>,
): 'signed-out' | 'switched' | undefined {
  if (key !== null && key !== USER_KEY) return
  const previous = currentUser.value
  let user: AuthResult | null = null
  try {
    user = newValue ? parseUser(newValue) : null
  } catch {
    // An unreadable entry cannot keep this tab signed in.
  }
  currentUser.value = user
  if (!previous) return
  if (!user) return 'signed-out'
  return user.userId === previous.userId ? undefined : 'switched'
}
