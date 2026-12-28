import { readonly, ref } from 'vue'
import { useSession } from '@/features/auth/store/session'
import type { PathProgressDto } from '@/shared/api/schema'
import type { JlptLevel } from '@/shared/types/api'
import { progressApi } from './api/progress.api'
import { pathLevels, type PathLevel } from './outline'
import {
  currentLevel, isAhead, loadProgress, mergeLesson, receiveProgress, rememberLevel, restoreProgress, type PathProgress,
} from './progress'

interface Attempt {
  userId: string
  /** Asks the account for what other devices did. */
  pull: boolean
  /** Leaves the learner in the lesson when the session has expired. */
  quiet: boolean
}

const failed = ref(false)
const received = ref(0)
/** `received` goes up each time progress from the account reaches this device. */
export const progressSync = { failed: readonly(failed), received: readonly(received) }

const { currentUser } = useSession()
const isSignedIn = (userId: string) => currentUser.value?.userId === userId
const catalogLevel = (level: PathLevel) => Number(level[1]) as JlptLevel

let account: { userId: string; paths: Partial<Record<PathLevel, PathProgress>> } | undefined
let wanted: Attempt | undefined
let job: Promise<void> | undefined

/** One attempt runs at a time. Asking again meanwhile adds a single attempt that covers everything since. */
export function syncProgress(userId: string, { pull = false, quiet = true } = {}): Promise<void> {
  if (wanted?.userId === userId) {
    pull ||= wanted.pull
    quiet &&= wanted.quiet
  }
  wanted = { userId, pull, quiet }
  return job ??= run().finally(() => { job = undefined })
}

async function run() {
  while (wanted) {
    const next = wanted
    wanted = undefined
    try {
      await attempt(next)
      failed.value = false
    } catch {
      // Everything stays on this device, and the next attempt finds what is missing again.
      failed.value = true
    }
  }
}

async function attempt({ userId, pull, quiet }: Attempt) {
  // Requests carry the token of whoever is signed in now.
  if (!isSignedIn(userId)) return
  const options = { handleUnauthorized: !quiet }
  if (pull || account?.userId !== userId) {
    // When this load fails, the next attempt asks again instead of trusting the old copy.
    account = undefined
    receive(userId, await progressApi.load(options))
    received.value++
  }
  const last = currentLevel(userId)
  // The level saved last is the one other devices open.
  for (const level of [...pathLevels.filter(level => level !== last), last]) {
    const progress = unsent(level, userId)
    if (!progress) continue
    if (!isSignedIn(userId)) return
    const lessons = Object.entries(progress.lessons).map(([id, state]) => ({ id, ...state }))
    await progressApi.save(catalogLevel(level), { active: progress.active, lessons }, options)
    account!.paths[level] = { active: progress.active, lessons: { ...account!.paths[level]?.lessons, ...progress.lessons } }
    writeSeenLevel(userId, level)
  }
}

function receive(userId: string, saved: PathProgressDto[]) {
  account = { userId, paths: {} }
  for (const { level, active, lessons } of saved) {
    const path = pathLevels.find(path => catalogLevel(path) === level)
    if (!path) continue
    const progress = restoreProgress(path, JSON.stringify({ active, lessons: Object.fromEntries(lessons.map(({ id, ...state }) => [id, state])) }))
    account.paths[path] = progress
    receiveProgress(path, userId, progress)
  }
  // Follow another device to its level, but keep a level chosen here since then.
  const latest = pathLevels.find(path => account!.paths[path] && catalogLevel(path) === saved[0].level) ?? ''
  if (latest && latest !== readSeenLevel(userId)) rememberLevel(latest, userId)
  writeSeenLevel(userId, latest)
}

/** What the account lacks at this level. The open lesson always goes along. */
function unsent(level: PathLevel, userId: string): PathProgress | undefined {
  const { active, lessons } = loadProgress(level, userId)
  const saved = account!.paths[level]
  const ahead = Object.entries(lessons).filter(([id, state]) => isAhead(state, saved?.lessons[id]))
  if (!lessons[active] || (!ahead.length && active === saved?.active)) return
  return {
    active,
    lessons: Object.fromEntries([[active, lessons[active]] as const, ...ahead]
      .map(([id, state]) => [id, mergeLesson(state, saved?.lessons[id])])),
  }
}

/** The latest level the account had when this device last asked. */
const seenKey = (userId: string) => `jlpt.path.synced:${userId}`
function readSeenLevel(userId: string): string | null {
  try { return localStorage.getItem(seenKey(userId)) } catch { return null }
}
function writeSeenLevel(userId: string, level: string) {
  try { localStorage.setItem(seenKey(userId), level) } catch { /* The next visit asks the account first. */ }
}

/** Waits a moment for the account on a device that has never asked, so the path opens at the right lesson. */
export async function firstSync(userId: string, patience = 3000) {
  if (account?.userId === userId || readSeenLevel(userId) !== null) return
  await Promise.race([syncProgress(userId, { pull: true }), new Promise(resolve => setTimeout(resolve, patience))])
}
