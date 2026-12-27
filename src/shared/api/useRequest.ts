import { computed, onScopeDispose, reactive, ref } from 'vue'
import { tr } from '@/shared/i18n'
import { getErrorSource } from './http'

/** One request at a time: starting another, or leaving the page, cancels the one still running. */
export function useRequest() {
  const loading = ref(false)
  const message = ref('')
  const error = computed({ get: () => tr(message.value), set: (value) => { message.value = value } })
  let current: AbortController | undefined

  function cancel(): void {
    current?.abort()
    current = undefined
    loading.value = false
    message.value = ''
  }

  /** `failed` runs after `error` is filled in, so it can replace the message. Neither callback runs once cancelled. */
  async function run<T>(
    send: (signal: AbortSignal) => Promise<T>,
    done: (data: T) => unknown,
    failed?: (cause: unknown) => void,
  ): Promise<void> {
    cancel()
    const request = new AbortController()
    current = request
    loading.value = true
    try {
      const data = await send(request.signal)
      if (!request.signal.aborted) await done(data)
    } catch (cause) {
      if (request.signal.aborted) return
      // The rest of a group sent together is no longer needed.
      request.abort()
      message.value = getErrorSource(cause)
      failed?.(cause)
    } finally {
      if (current === request) loading.value = false
    }
  }

  onScopeDispose(cancel)

  return reactive({ loading, error, run, cancel })
}
