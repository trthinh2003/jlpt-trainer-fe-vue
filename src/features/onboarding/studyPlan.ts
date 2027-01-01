import { guestId } from '@/shared/guest'
import { JlptLevel } from '@/shared/types/api'
import type { PlacementStudyPlan, StudyDestination } from './types'

const plansInSession = new Map<string, PlacementStudyPlan>()

function storageKey(userId: string): string {
  return `jlpt_placement_plan:${userId}`
}

function readDestination(value: unknown): StudyDestination | undefined {
  if (!value || typeof value !== 'object' || !('route' in value) || !('level' in value)) return
  const { route, level } = value
  if (route !== 'vocabs' && route !== 'kanjis' && route !== 'grammar') return
  if (level !== JlptLevel.N5 && level !== JlptLevel.N4 && level !== JlptLevel.N3) return
  return { route, level }
}

export function readStudyPlan(userId: string): PlacementStudyPlan | undefined {
  const current = plansInSession.get(userId)
  if (current) return current

  try {
    const raw = localStorage.getItem(storageKey(userId))
    if (!raw) return
    const saved: unknown = JSON.parse(raw)
    if (!saved || typeof saved !== 'object' || !('primary' in saved)) return
    const primary = readDestination(saved.primary)
    if (!primary) return
    return {
      primary,
      review: 'review' in saved ? readDestination(saved.review) : undefined,
      practiceKana: 'practiceKana' in saved && saved.practiceKana === true ? true : undefined,
    }
  } catch {
    return
  }
}

export function saveStudyPlan(userId: string, { primary, review, practiceKana }: PlacementStudyPlan): void {
  const plan = {
    primary: { route: primary.route, level: primary.level },
    review: review ? { route: review.route, level: review.level } : undefined,
    practiceKana,
  }
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(plan))
    plansInSession.delete(userId)
  } catch {
    plansInSession.set(userId, plan)
  }
}

/** A plan the account already has on this device stays. */
export function adoptGuestPlan(userId: string): void {
  const plan = readStudyPlan(guestId)
  if (!plan) return
  if (!readStudyPlan(userId)) saveStudyPlan(userId, plan)
  plansInSession.delete(guestId)
  try { localStorage.removeItem(storageKey(guestId)) } catch { /* Nothing was stored. */ }
}
