const storageKey = 'jlpt_chunk_reload_at'
const retryAfterMs = 60_000
const chunkError = /dynamically imported module|importing a module script failed|unable to preload css/i

export function recoverFromStaleChunk(
  error: unknown,
  target: string,
  open: (url: string) => void = (url) => window.location.assign(url),
): boolean {
  if (!(error instanceof Error) || !chunkError.test(error.message)) return false
  try {
    const last = Number(sessionStorage.getItem(storageKey))
    if (last && Date.now() - last < retryAfterMs) return false
    sessionStorage.setItem(storageKey, String(Date.now()))
  } catch {
    return false
  }
  open(target)
  return true
}
