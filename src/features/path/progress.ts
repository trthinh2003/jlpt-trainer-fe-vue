import { readStudyPlan } from '@/features/onboarding/studyPlan'
import { guestId } from '@/shared/guest'
import { lessonLinks, pathLevels, type PathLevel } from './outline'

export interface LessonState {
  /** -1 opens the study material, then one step per question. */
  step: number
  missed: number[]
  /** Counts replays. Each one picks other words to practise. */
  round: number
  recap: boolean
  completed: boolean
}

export interface PathProgress {
  active: string
  lessons: Record<string, LessonState>
}

export const newLesson = (round = 0, completed = false): LessonState => ({ step: -1, missed: [], round, recap: false, completed })

const inMemory = new Map<string, string>()
const keyFor = (level: PathLevel, userId: string) => `jlpt.path.${level}.v1:${userId}`
const whole = (value: unknown, min: number, max = 99): value is number => typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max

const inOrder = (missed: number[]) => [...new Set(missed)].sort((a, b) => a - b)

/** Keeps to the limits the server checks, so one odd entry cannot hold back the rest. */
export function restoreProgress(level: PathLevel, raw: string | null): PathProgress {
  let saved: Partial<PathProgress> | null = null
  try { if (raw) saved = JSON.parse(raw) } catch { /* Start with an empty path. */ }
  const links = lessonLinks(level)
  const lessons: PathProgress['lessons'] = {}
  for (const { id } of links) {
    const state = saved?.lessons?.[id]
    if (!state || typeof state !== 'object') continue
    const step = whole(state.step, -1) ? state.step : -1
    lessons[id] = {
      step,
      missed: Array.isArray(state.missed) ? inOrder(state.missed.filter(i => whole(i, 0) && i <= step)) : [],
      round: whole(state.round, 0, 9999) ? state.round : 0,
      recap: state.recap === true && state.completed === true,
      completed: state.completed === true,
    }
  }
  return { active: links.some(({ id }) => id === saved?.active) ? saved!.active! : links[0].id, lessons }
}

/** The first two lessons of the earlier seven-lesson path are unchanged. */
function fromSevenLessons(userId: string): PathProgress {
  const progress = restoreProgress('n5', null)
  try {
    const { stages } = JSON.parse(localStorage.getItem('jlpt.n5.v1:' + userId) ?? '{}')
    for (const [i, id] of ['vowels', 'k'].entries()) if (stages?.[i]?.completed === true) progress.lessons[id] = newLesson(0, true)
  } catch { /* Start with an empty path. */ }
  return progress
}

export function loadProgress(level: PathLevel, userId: string): PathProgress {
  const key = keyFor(level, userId)
  const fallback = inMemory.get(key)
  let saved: PathProgress
  try {
    const raw = localStorage.getItem(key)
    saved = raw === null && level === 'n5' ? fromSevenLessons(userId) : restoreProgress(level, raw)
  } catch { saved = restoreProgress(level, null) }
  if (!fallback) return saved
  // This tab could not write for a while. Another tab may have, so both copies count.
  const { active, lessons } = restoreProgress(level, fallback)
  for (const [id, state] of Object.entries(saved.lessons)) lessons[id] = mergeLesson(state, lessons[id])
  return { active, lessons }
}

export function saveProgress(level: PathLevel, userId: string, progress: PathProgress): boolean {
  const key = keyFor(level, userId)
  // Only the open lesson changed here. The others may have moved on in another tab.
  const latest = loadProgress(level, userId).lessons
  const { active, lessons } = progress
  const state = lessons[active] ?? newLesson()
  const open = { ...state, completed: state.completed || latest[active]?.completed === true }
  progress.lessons = { ...latest, [active]: open }
  // Another tab may be further in this lesson too. The screen stays where it is, the saved copy does not go back.
  return store(key, { active, lessons: { ...latest, [active]: mergeLesson(open, latest[active]) } })
}

function store(key: string, progress: PathProgress): boolean {
  const data = JSON.stringify(progress)
  try {
    localStorage.setItem(key, data)
    inMemory.delete(key)
    return true
  } catch {
    inMemory.set(key, data)
    return false
  }
}

/** The copy that got further wins, so devices end up the same whichever arrives first. */
export function mergeLesson(a: LessonState, b: LessonState | undefined): LessonState {
  if (!b) return a
  const lead = a.round - b.round || a.step - b.step
  const { step, round, missed, recap } = lead < 0 ? b : a
  return {
    step,
    missed: lead ? missed : inOrder([...a.missed, ...b.missed]),
    round,
    recap: lead ? recap : a.recap || b.recap,
    completed: a.completed || b.completed,
  }
}

/** Whether the account still lacks something that was studied here. */
export const isAhead = (here: LessonState, there: LessonState | undefined) =>
  !there || JSON.stringify(mergeLesson(there, here)) !== JSON.stringify(there)

/** Adds what the account has to this device. The lesson being studied here stays open. */
export function receiveProgress(level: PathLevel, userId: string, saved: PathProgress) {
  const { active, lessons } = loadProgress(level, userId)
  const open = lessons[active]
  for (const [id, state] of Object.entries(saved.lessons)) lessons[id] = mergeLesson(state, lessons[id])
  store(keyFor(level, userId), { active: open && isAhead(open, saved.lessons[active]) ? active : saved.active, lessons })
}

const levelKey = (userId: string) => `jlpt.path.level:${userId}`

export function rememberLevel(level: PathLevel, userId: string) {
  try { localStorage.setItem(levelKey(userId), level) } catch { /* The next visit starts from the quiz result again. */ }
}

/** The level opened last, or the one the placement quiz suggests. */
export function currentLevel(userId: string): PathLevel {
  let saved: string | null = null
  try { saved = localStorage.getItem(levelKey(userId)) } catch { /* Use the quiz result. */ }
  const planned = `n${readStudyPlan(userId)?.primary.level}`
  return pathLevels.find(level => level === saved) ?? pathLevels.find(level => level === planned) ?? 'n5'
}

/** Progress made here without an account joins what the account already has. */
export function adoptGuestPath(userId: string) {
  for (const level of pathLevels) {
    const key = keyFor(level, guestId)
    const progress = loadProgress(level, guestId)
    if (isStarted(progress)) receiveProgress(level, userId, progress)
    inMemory.delete(key)
    try { localStorage.removeItem(key) } catch { /* Nothing was stored. */ }
  }
  try {
    const opened = pathLevels.find(level => level === localStorage.getItem(levelKey(guestId)))
    if (opened && localStorage.getItem(levelKey(userId)) === null) rememberLevel(opened, userId)
    localStorage.removeItem(levelKey(guestId))
  } catch { /* The next visit starts from the quiz result. */ }
}

export const isStarted = ({ lessons }: PathProgress) => Object.values(lessons).some(state => state.completed || state.step >= 0)

/** The lesson to continue with, or undefined when all are done. */
export function nextLesson(level: PathLevel, { active, lessons }: PathProgress): string | undefined {
  const ids = lessonLinks(level).map(({ id }) => id)
  const state = lessons[active]
  if (!state?.completed || (state.step >= 0 && !state.recap)) return active
  const open = (id: string) => !lessons[id]?.completed
  return ids.slice(ids.indexOf(active) + 1).find(open) ?? ids.find(open)
}

export function recordAnswer(state: LessonState, right: boolean, total: number) {
  if (state.step < 0 || state.step >= total) return
  if (!right) {
    if (!state.missed.includes(state.step)) state.missed.push(state.step)
    return
  }
  state.step++
  if (state.step === total) {
    state.completed = true
    state.recap = true
  }
}
