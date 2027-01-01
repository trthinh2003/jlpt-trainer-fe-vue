import type { LocationQuery } from 'vue-router'
import { guestId } from '@/shared/guest'
import type { PersonId } from './talks'

/** The one conversation that opens without an account. */
export const guestTalk: PersonId = 'clerk'
export const isGuestTalk = ({ view, with: person }: LocationQuery) => view === 'flat' && person === guestTalk

export const talksKey = (userId: string) => `jlpt.kaiwa.v1.${userId}`
const triedKey = (userId: string) => `${talksKey(guestId)}.${userId}`

function waiting(userId: string): string[] {
  try {
    const tried: unknown = JSON.parse(localStorage.getItem(triedKey(userId)) ?? '[]')
    return Array.isArray(tried) ? tried : []
  } catch { return [] }
}

/** Sets the guest's result aside for whoever signs in first. It joins theirs when they open the conversations. */
export function adoptGuestTalks(userId: string): void {
  try {
    const tried = localStorage.getItem(talksKey(guestId))
    if (!tried) return
    localStorage.setItem(triedKey(userId), JSON.stringify([...waiting(userId), tried]))
    localStorage.removeItem(talksKey(guestId))
  } catch { /* Nothing was stored. */ }
}

/** Hands over what was set aside, once it is kept. */
export function takeGuestTalks(userId: string, keep: (saved: string) => void): void {
  waiting(userId).forEach(keep)
  try { localStorage.removeItem(triedKey(userId)) } catch { /* Nothing was stored. */ }
}
