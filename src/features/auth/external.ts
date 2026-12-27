import type { ExternalSignInOption } from '@/shared/api/schema'
import type { Narrow } from '@/shared/types/api'
import { useSession } from './store/session'
import type { ProviderName } from './types'

export type ProviderSlug = Lowercase<ProviderName>

export const providerNames: Record<ProviderSlug, ProviderName> = { google: 'Google', github: 'GitHub' }

export type ExternalOption = Narrow<ExternalSignInOption, { provider: ProviderName }>

/** `connect` adds the provider to the account that is signed in, instead of signing in with it. */
interface Attempt { provider: string; state: string; verifier: string; redirect: string; connect: boolean; userId?: string }

const ATTEMPT_KEY = 'jlpt_external_sign_in'

function base64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

const secret = () => base64Url(crypto.getRandomValues(new Uint8Array(32)))

/** Browsers only offer hashing on https and localhost. */
export const canSignInExternally = () => typeof crypto !== 'undefined' && !!crypto.subtle

/** Remembers this attempt in the tab and returns the provider's address. */
export async function beginExternalSignIn(
  { provider, signInUrl }: ExternalOption, redirect: string, connect = false,
): Promise<string> {
  const userId = connect ? useSession().currentUser.value?.userId : undefined
  const attempt: Attempt = { provider: provider.toLowerCase(), state: secret(), verifier: secret(), redirect, connect, userId }
  const challenge = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(attempt.verifier))
  sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt))
  const url = new URL(signInUrl)
  url.searchParams.set('state', attempt.state)
  url.searchParams.set('code_challenge', base64Url(new Uint8Array(challenge)))
  url.searchParams.set('code_challenge_method', 'S256')
  return url.href
}

/** Returns the attempt this answer belongs to, once. An answer nobody here asked for gets nothing. */
export function takeAttempt(provider: string, state: unknown): Attempt | undefined {
  try {
    const attempt = JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) ?? 'null') as Attempt | null
    sessionStorage.removeItem(ATTEMPT_KEY)
    if (attempt?.provider !== provider || attempt.state !== state) return
    if (attempt.connect && (!attempt.userId || attempt.userId !== useSession().currentUser.value?.userId)) return
    return attempt
  } catch {
    return undefined
  }
}

/** Where to go after signing in. Only paths inside the app are accepted. */
export function returnPath(redirect: unknown): string {
  return typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/vocabs'
}
