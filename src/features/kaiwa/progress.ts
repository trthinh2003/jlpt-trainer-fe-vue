import { onMounted, onUnmounted, ref } from 'vue'
import { useSession } from '@/features/auth/store/session'
import { dashboardApi } from '@/features/dashboard/api/dashboard.api'
import type { TalkResult } from '@/shared/api/schema'
import { guestId } from '@/shared/guest'
import { newId } from '@/shared/uuid'
import { talksApi } from './api/talks.api'
import { takeGuestTalks, talksKey } from './guest'
import { talks } from './talks'

const talkIds = talks.map(({ id }) => id)

/** Fewest slips in each finished conversation, and whether the letter was posted. */
export interface Progress { slips: Partial<Record<string, number>>; posted: boolean }

/** Keeps to the limits the server checks, so one odd entry cannot hold back the rest. */
export function readProgress(raw: string | null): Progress {
  let saved
  try { saved = JSON.parse(raw ?? 'null') } catch { saved = null }
  const slips: Progress['slips'] = {}
  for (const id of talkIds) {
    const value = saved?.slips?.[id]
    if (Number.isInteger(value) && value >= 0 && value < 100) slips[id] = value
  }
  return { slips, posted: saved?.posted === true }
}

/** The best of two copies. The server merges by the same rule. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const slips = { ...a.slips }
  for (const id of talkIds) {
    const other = b.slips[id]
    if (other !== undefined) slips[id] = Math.min(other, slips[id] ?? other)
  }
  return { slips, posted: a.posted || b.posted }
}

/** The account keeps one list. The posted letter is in it as a talk without slips. */
const letter = 'postbox'
export function toResults({ slips, posted }: Progress): TalkResult[] {
  const results = talkIds.flatMap(id => slips[id] === undefined ? [] : { id, slips: slips[id] })
  return posted ? [...results, { id: letter, slips: 0 }] : results
}
export function fromResults(results: TalkResult[]): Progress {
  return readProgress(JSON.stringify({
    slips: Object.fromEntries(results.map(({ id, slips }) => [id, slips])),
    posted: results.some(({ id }) => id === letter),
  }))
}
/** What the account still lacks. */
export function unsent(here: Progress, account: Progress): TalkResult[] {
  const saved = new Map(toResults(account).map(({ id, slips }) => [id, slips]))
  return toResults(here).filter(({ id, slips }) => slips < (saved.get(id) ?? Infinity))
}

function load(key: string): Progress {
  try { return readProgress(localStorage.getItem(key)) } catch { return readProgress(null) }
}

/** When each conversation ended that has not made its day a study day yet. The server accepts a week. */
export type Uncounted = Record<string, number>
export function readUncounted(raw: string | null, now = Date.now()): Uncounted {
  let saved
  try { saved = JSON.parse(raw ?? 'null') } catch { saved = null }
  return Object.fromEntries(Object.entries(saved ?? {}).filter((entry): entry is [string, number] =>
    /^[\da-f-]{36}$/.test(entry[0]) && typeof entry[1] === 'number' && now - entry[1] < 7 * 24 * 3600_000))
}

/** Kept on this device first, then in the account. */
export function useProgress(userId: string) {
  const { currentUser } = useSession()
  const isSignedIn = () => currentUser.value?.userId === userId
  const progress = ref(load(talksKey(userId)))
  const unsaved = ref(false)
  const uncountedKey = `${talksKey(userId)}.uncounted`
  let uncounted: Uncounted = {}
  let account: Progress | undefined
  let queue = Promise.resolve()

  function keep(next: Progress) {
    // Another tab may have saved more since.
    progress.value = mergeProgress(mergeProgress(load(talksKey(userId)), progress.value), next)
    try { localStorage.setItem(talksKey(userId), JSON.stringify(progress.value)) } catch { /* Session only */ }
  }
  function count(change: (talks: Uncounted) => void) {
    // Another tab may have changed the list since.
    try { uncounted = readUncounted(localStorage.getItem(uncountedKey)) } catch { /* Session only */ }
    change(uncounted)
    try { localStorage.setItem(uncountedKey, JSON.stringify(uncounted)) } catch { /* Session only */ }
  }

  async function send(handleUnauthorized: boolean) {
    // Requests go out for whoever is signed in now.
    if (!isSignedIn()) return
    const options = { handleUnauthorized }
    try {
      if (!account) {
        account = fromResults(await talksApi.load(options))
        keep(account)
      }
      const results = unsent(progress.value, account)
      if (results.length && isSignedIn()) {
        await talksApi.save(results, options)
        account = mergeProgress(account, fromResults(results))
      }
      for (const [talk, endedAt] of Object.entries(uncounted)) {
        if (!isSignedIn()) return
        await dashboardApi.recordTalk(talk, Math.max(0, Math.floor((Date.now() - endedAt) / 1000)))
        count((talks) => { delete talks[talk] })
      }
      unsaved.value = false
    } catch {
      // Everything stays on this device, and the next attempt finds what is missing again.
      unsaved.value = true
    }
  }
  function sync(handleUnauthorized = false) {
    return queue = queue.then(() => send(handleUnauthorized))
  }
  const online = () => { void sync() }

  if (userId !== guestId) {
    takeGuestTalks(userId, tried => keep(readProgress(tried)))
    count(() => {})
    onMounted(() => {
      void sync(true)
      window.addEventListener('online', online)
    })
    onUnmounted(() => window.removeEventListener('online', online))
  }

  return {
    progress, unsaved, retry: () => sync(true),
    finish(id: string, slips: number) {
      keep({ slips: { [id]: slips }, posted: false })
      if (userId !== guestId) count((talks) => { talks[newId()] = Date.now() })
      void sync()
    },
    post() {
      keep({ slips: {}, posted: true })
      void sync()
    },
  }
}
