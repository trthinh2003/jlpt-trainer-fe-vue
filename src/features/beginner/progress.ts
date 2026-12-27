import { lessons } from './lessons'

export interface LessonState {
  // -1 opens the study material, 0..n-1 are exercises, n is the recap.
  step: number
  missed: number[]
  completed: boolean
}

export interface PathProgress {
  active: number
  stages: LessonState[]
}

const inMemory = new Map<string, string>()
const keyFor = (userId: string) => 'jlpt.n5.v1:' + userId
const validIndex = (value: unknown, length: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < length

export function restoreProgress(raw: string | null): PathProgress {
  let saved: Partial<PathProgress> | null = null
  try { if (raw) saved = JSON.parse(raw) } catch { /* Start with an empty path. */ }
  const stages = lessons.map(({ questions }, index) => {
    const state = Array.isArray(saved?.stages) ? saved.stages[index] : undefined
    const step = validIndex(state?.step, questions.length + 1) ? state.step : -1
    const missed = new Set<number>()
    if (Array.isArray(state?.missed)) {
      for (const i of state.missed) if (validIndex(i, questions.length) && i <= step) missed.add(i)
    }
    return { step, missed: [...missed], completed: step === questions.length || state?.completed === true }
  })
  return { active: validIndex(saved?.active, stages.length) ? saved.active : 0, stages }
}

export function loadProgress(userId: string): PathProgress {
  const key = keyFor(userId)
  const fallback = inMemory.get(key)
  if (fallback) return restoreProgress(fallback)
  try { return restoreProgress(localStorage.getItem(key)) } catch { return restoreProgress(null) }
}

export function saveProgress(userId: string, state: PathProgress): boolean {
  const key = keyFor(userId)
  const data = JSON.stringify(state)
  try {
    localStorage.setItem(key, data)
    inMemory.delete(key)
    return true
  } catch {
    inMemory.set(key, data)
    return false
  }
}

export function nextLesson(progress: PathProgress): number {
  const { active, stages } = progress
  if (stages[active].step < lessons[active].questions.length) return active
  const later = stages.findIndex((state, i) => i > active && !state.completed)
  return later >= 0 ? later : stages.findIndex(state => !state.completed)
}

export function recordAnswer(progress: PathProgress, choice: number): boolean {
  const { active, stages } = progress
  const stage = stages[active]
  const questions = lessons[active].questions
  const question = questions[stage.step]
  if (!question || !validIndex(choice, question.options.length)) return false
  if (choice !== question.answer) {
    if (!stage.missed.includes(stage.step)) stage.missed.push(stage.step)
    return false
  }
  stage.step++
  if (stage.step === questions.length) stage.completed = true
  return true
}
