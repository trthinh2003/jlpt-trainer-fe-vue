/** Leaves time for the request to reach the server before the attempt expires. */
export const autoSubmitSeconds = 3

/** An untouched attempt is left to expire instead of being saved as a zero score. */
export function shouldAutoSubmit(remainingSeconds: number, answeredCount: number): boolean {
  return remainingSeconds > 0 && remainingSeconds <= autoSubmitSeconds && answeredCount > 0
}
