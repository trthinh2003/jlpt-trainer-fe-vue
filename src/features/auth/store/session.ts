import { computed, readonly, shallowRef } from 'vue'
import { newId } from '@/shared/uuid'
import type { AuthResult } from '../types'

const USER_KEY = 'jlpt_user'

/** Who is signed in. The token itself is in a cookie that scripts cannot read. */
export interface Account extends AuthResult {
  /** Tells apart two times the same person signed in. */
  signIn: string
}

function forgetStored(): void {
  try {
    localStorage.removeItem(USER_KEY)
  } catch {
    // The current session is managed in memory when storage is unavailable.
  }
}

function parseAccount(raw: string): Account | null {
  const user: unknown = JSON.parse(raw)
  return typeof user === 'object' && user !== null &&
    'signIn' in user && 'userId' in user && 'email' in user && 'displayName' in user
    ? user as Account : null
}

function readStored(): Account | null {
  try {
    // Earlier versions kept the token here, where any script on the page could read it.
    localStorage.removeItem('jlpt_token')
    const raw = localStorage.getItem(USER_KEY)
    const account = raw ? parseAccount(raw) : null
    if (raw && !account) forgetStored()
    return account
  } catch {
    forgetStored()
    return null
  }
}

const currentUser = shallowRef<Account | null>(readStored())
export const isAuthenticated = computed(() => currentUser.value !== null)

export function useSession() {
  return { currentUser: readonly(currentUser), isAuthenticated }
}

export const currentAccount = () => currentUser.value

export function setSession({ userId, email, displayName }: AuthResult): void {
  currentUser.value = { userId, email, displayName, signIn: newId() }
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(currentUser.value))
  } catch {
    forgetStored()
  }
}

export function clearSession(): void {
  const account = currentUser.value
  currentUser.value = null
  try {
    // Another tab may already have saved a newer session.
    const stored = localStorage.getItem(USER_KEY)
    if (stored && account && parseAccount(stored)?.signIn !== account.signIn) return
  } catch {
    return
  }
  forgetStored()
}

/** Notices another tab signing in or out. Until this page loads again, it may not act for the new person. */
export function applyStoredSession(
  { key, newValue }: Pick<StorageEvent, 'key' | 'newValue'>,
): 'signed-in' | 'signed-out' | 'switched' | undefined {
  if (key !== null && key !== USER_KEY) return
  const previous = currentUser.value
  let account: Account | null = null
  try {
    account = newValue ? parseAccount(newValue) : null
  } catch {
    // An unreadable entry cannot keep this tab signed in.
  }
  if (account && account.userId === previous?.userId) {
    currentUser.value = account
    return
  }
  currentUser.value = null
  if (account) return previous ? 'switched' : 'signed-in'
  return previous ? 'signed-out' : undefined
}
