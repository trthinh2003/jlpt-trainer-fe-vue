import { request } from '@/shared/api/http'

/** `hour` is Vietnam time, null when the reminder is off. */
export interface ReviewReminder {
  available: boolean
  hour: number | null
}

const path = '/review-reminder'

export const reminderApi = {
  get(signal: AbortSignal): Promise<ReviewReminder> {
    return request(path, { signal })
  },
  set(hour: number | null): Promise<ReviewReminder> {
    return request(path, { method: 'PUT', body: JSON.stringify({ hour }) })
  },
  stop(token: string): Promise<void> {
    return request(`${path}/stop`, { method: 'POST', body: JSON.stringify({ token }), handleUnauthorized: false })
  },
}
