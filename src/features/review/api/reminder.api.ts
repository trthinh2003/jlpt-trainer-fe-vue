import { request } from '@/shared/api/http'
import type { ReviewReminderDto, SetReviewReminder, StopReviewReminder } from '@/shared/api/schema'

/** `hour` is Vietnam time, null when the reminder is off. */
export type ReviewReminder = ReviewReminderDto

const path = '/review-reminder'

export const reminderApi = {
  get(signal: AbortSignal): Promise<ReviewReminder> {
    return request(path, { signal })
  },
  set(hour: number | null): Promise<ReviewReminder> {
    return request(path, { method: 'PUT', body: JSON.stringify({ hour } satisfies SetReviewReminder) })
  },
  stop(token: string): Promise<void> {
    return request(`${path}/stop`, { method: 'POST', body: JSON.stringify({ token } satisfies StopReviewReminder), handleUnauthorized: false })
  },
}
