import { onBeforeUnmount, onMounted, watch } from 'vue'
import { progressSync, syncProgress } from './sync'

/** Keeps the account up to date while a lesson is open. */
export function useProgressSync(userId: string, onReceived: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined
  let retries: ReturnType<typeof setInterval> | undefined

  function send() {
    clearTimeout(timer)
    void syncProgress(userId)
  }
  /** An answer and the step after it usually go out together. */
  function queue() {
    clearTimeout(timer)
    timer = setTimeout(send, 800)
  }
  function onVisibility() {
    if (document.hidden) send()
    else void syncProgress(userId, { pull: true })
  }

  watch(progressSync.received, onReceived)
  onMounted(() => {
    void syncProgress(userId, { pull: true, quiet: false })
    retries = setInterval(() => { if (progressSync.failed.value) send() }, 30_000)
    window.addEventListener('online', send)
    document.addEventListener('visibilitychange', onVisibility)
  })
  onBeforeUnmount(() => {
    clearInterval(retries)
    window.removeEventListener('online', send)
    document.removeEventListener('visibilitychange', onVisibility)
    send()
  })

  return { failed: progressSync.failed, queue, retry: () => syncProgress(userId, { quiet: false }) }
}
