import { computed, onScopeDispose, reactive, ref } from 'vue'
import { tr } from '@/shared/i18n'
import { getErrorSource } from './http'

/** One request at a time: starting another, or leaving the page, cancels the one still running. */
export function useRequest() {
  const loading = ref(false)
  const message = ref('')
  const error = computed({ get: () => tr(message.value), set: (value) => { message.value = value } })
  let current: AbortController | undefined

  /** `failed` runs after `error` is filled in, so it can replace the message. Neither callback runs once cancelled. */
  async function run<T>(
    send: (signal: AbortSignal) => Promise<T>,
    done: (data: T) => unknown,
    failed?: (cause: unknown) => void,
  ): Promise<void> {
    current?.abort()
    const request = new AbortController()
    current = request
    loading.value = true
    message.value = ''
    try {
      const data = await send(request.signal)
      if (!request.signal.aborted) await done(data)
    } catch (cause) {
      if (request.signal.aborted) return
      message.value = getErrorSource(cause)
      failed?.(cause)
    } finally {
      if (current === request) loading.value = false
    }
  }

  onScopeDispose(() => current?.abort())

  return reactive({ loading, error, run })
}
