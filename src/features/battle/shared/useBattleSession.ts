import { onScopeDispose, ref, shallowRef } from 'vue'
import { getErrorMessage } from '@/shared/api/http'
import { newId } from '@/shared/uuid'
import { battleApi, type ServerBattle } from './battle.api'
import { createBattle } from './battle'
import { useLimit } from './limit'

type LocalState = ReturnType<ReturnType<typeof createBattle>['tick']>
type State = Omit<LocalState, 'question'> & {
  question: { id: string | number; prompt: string; choices: string[] } | null
}

export function useBattleSession() {
  const sample = createBattle()
  const state = shallowRef<State>(sample.tick())
  const level = ref(5)
  const limit = useLimit()
  const dueOnly = ref(false)
  const battleId = ref('')
  const busy = ref(false)
  const error = ref('')
  const abort = new AbortController()
  const api = battleApi(abort.signal)
  let deadline = 0
  onScopeDispose(() => abort.abort())

  async function sync(fetchState: () => Promise<ServerBattle>) {
    if (busy.value) return false
    busy.value = true
    error.value = ''
    try {
      const row = await fetchState()
      if (abort.signal.aborted) return false
      battleId.value = row.id
      dueOnly.value = row.dueOnly
      level.value = row.level
      const remainingMs = row.remainingMs ?? Infinity
      deadline = performance.now() + remainingMs
      state.value = { ...row, seconds: Math.ceil(remainingMs / 1000), last: row.answers.at(-1) ?? null }
      return true
    } catch (e) {
      if (!abort.signal.aborted) error.value = getErrorMessage(e)
      return false
    } finally {
      busy.value = false
    }
  }

  function start(existing?: string) {
    if (existing) return sync(() => api.get(existing))
    if (level.value) return sync(() => api.start(level.value, dueOnly.value, limit.value))
    battleId.value = ''
    dueOnly.value = false
    error.value = ''
    state.value = sample.start(limit.value)
    return true
  }

  function tick() {
    if (state.value.phase !== 'playing') return
    if (!battleId.value) {
      const next = sample.tick()
      if (next.seconds !== state.value.seconds) state.value = next
      return
    }
    const seconds = Math.max(0, Math.ceil((deadline - performance.now()) / 1000))
    if (seconds !== state.value.seconds) state.value = { ...state.value, seconds }
    if (!seconds && !busy.value && !error.value) return reload()
  }

  function reload() {
    return sync(() => api.get(battleId.value))
  }

  async function submit(questionId: string | number, choice: string) {
    const q = state.value.question
    if (!q || q.id !== questionId || busy.value || error.value) return false
    if (typeof questionId === 'number') {
      const next = sample.submit(questionId, choice)
      if (!next) return false
      state.value = next
      return true
    }
    return sync(() => api.answer(battleId.value, questionId, q.choices.indexOf(choice), newId()))
  }

  return { state, level, dueOnly, battleId, busy, error, start, tick, reload, submit }
}
