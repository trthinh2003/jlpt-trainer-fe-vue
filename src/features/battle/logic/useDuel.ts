import { HubConnectionState } from '@microsoft/signalr'
import { computed, onUnmounted, ref, shallowRef } from 'vue'
import { ApiError, getErrorMessage } from '@/shared/api/http'
import { command, connectDuel, type Duel } from '../api/duel.api'
import { duelDeadline } from './duelClock'

export function useDuel() {
  const room = shallowRef<Duel>()
  const busy = ref(false)
  const problem = ref('')
  const delayed = ref(false)
  const seconds = ref(0)
  const done = computed(() => !!room.value && !['waiting','countdown','playing'].includes(room.value.phase))
  const signal = new AbortController()
  const key = 'kotoba.activeRoom'
  let deadline = 0
  let nextPoll = 0
  let nextListen = 0
  let polling = false
  let hub: ReturnType<typeof connectDuel> | undefined

  function receive(value: Duel) {
    const prev = room.value
    if (!prev || signal.signal.aborted) return
    const now = performance.now()
    const end = duelDeadline(prev, value, deadline, now)
    if (end === null) return
    deadline = end
    room.value = value
    seconds.value = Math.max(0, Math.ceil((deadline - now) / 1000))
    // An incoming hit does not report our presence to the server.
    if (done.value) {
      sessionStorage.removeItem(key)
      disconnect()
    }
  }

  function disconnect() {
    const old = hub
    hub = undefined
    void old?.stop()
  }

  function listen() {
    const live = connectDuel(receive)
    hub = live
    nextListen = performance.now() + 3000
    live.onreconnecting(() => { delayed.value = true })
    live.onreconnected(() => { delayed.value = false; void sync() })
    live.onclose(() => { if (hub === live) delayed.value = true })
    delayed.value = true
    void live.start().then(() => {
      if (hub !== live) return
      delayed.value = false
      void sync()
    }).catch(() => { if (hub === live) delayed.value = true })
  }

  async function sync() {
    if (polling || !room.value || done.value) return
    const code = room.value.code
    polling = true
    try {
      receive(await command('sync', { code }, signal.signal))
      if (room.value?.code !== code) return
      if (problem.value && !busy.value) problem.value = ''
      // SignalR stops retrying after a long drop. The API answers again, so reopen the live connection.
      if (hub?.state === HubConnectionState.Disconnected && performance.now() >= nextListen) listen()
    } catch (e) {
      if (room.value?.code !== code || done.value) return
      if (e instanceof ApiError && e.status === 404) reset()
      problem.value = getErrorMessage(e)
    } finally {
      polling = false
      nextPoll = performance.now() + (problem.value || delayed.value ? 1000 : 3000)
    }
  }

  async function act(action: 'create' | 'join' | 'ready' | 'answer' | 'leave' | 'sync', fields: object = {}) {
    if (busy.value) return
    busy.value = true
    problem.value = ''
    try {
      const value = await command(action, { code: room.value?.code, ...fields }, signal.signal)
      if (signal.signal.aborted) return
      if (!room.value) {
        nextPoll = performance.now() + 1000
        room.value = value
        receive(value)
        if (!done.value) {
          sessionStorage.setItem(key, value.code)
          listen()
        }
      } else receive(value)
    } catch (e) {
      if (action === 'sync' && e instanceof ApiError && e.status === 404) sessionStorage.removeItem(key)
      problem.value = getErrorMessage(e)
      nextPoll = 0
    } finally {
      busy.value = false
    }
  }

  function reset() {
    disconnect()
    sessionStorage.removeItem(key)
    room.value = undefined
    deadline = seconds.value = 0
    problem.value = ''
  }

  const saved = sessionStorage.getItem(key)
  if (saved) void act('sync', { code: saved })
  const timer = window.setInterval(() => {
    if (!room.value || done.value) return
    const now = performance.now()
    seconds.value = Math.max(0, Math.ceil((deadline - now) / 1000))
    if (now >= nextPoll || (seconds.value === 0 && !problem.value)) void sync()
  }, 100)
  document.addEventListener('visibilitychange', sync)
  onUnmounted(() => {
    window.clearInterval(timer)
    signal.abort()
    disconnect()
    document.removeEventListener('visibilitychange', sync)
  })
  return { room, busy, done, seconds, delayed, problem, act, reset }
}
