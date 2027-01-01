import { adoptGuestTalks } from '@/features/kaiwa/guest'
import { adoptGuestPlan } from '@/features/onboarding/studyPlan'
import { adoptGuestVisit } from '@/features/onboarding/visit'
import { adoptGuestPath } from '@/features/path/progress'

/** What was done here without an account moves into the one that signs in. */
export function adoptGuestWork(userId: string): void {
  adoptGuestPlan(userId)
  adoptGuestVisit(userId)
  adoptGuestPath(userId)
  adoptGuestTalks(userId)
}
