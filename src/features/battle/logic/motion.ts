export interface Strike {
  actor: 0 | 1
  fast: boolean
  special: boolean
  serial: number
}

// Combat has already been resolved. Only decorative frames may be dropped.
export function createMotion(
  render: (strike: Strike | null, forward: boolean) => void,
  now = () => performance.now(),
  schedule = (callback: () => void, ms: number) => {
    const id = window.setTimeout(callback, ms)
    return () => window.clearTimeout(id)
  },
) {
  let serial = 0
  let previousHit = -Infinity
  let pending: Strike | null = null
  let locked = false
  let cancel: (() => void) | undefined

  function play(hit: Strike) {
    cancel?.()
    locked = true
    render(hit, true)
    // Finish contact before playing the latest queued swing.
    cancel = schedule(() => {
      locked = false
      if (pending) {
        const next = pending
        pending = null
        play(next)
        return
      }
      render(hit, false)
      cancel = schedule(() => render(null, false), hit.fast ? 140 : 235)
    }, hit.fast ? 150 : 230)
  }

  function strike(right: boolean, special: boolean) {
    const time = now()
    const fast = right && time - previousHit < 700
    previousHit = right ? time : -Infinity
    const hit: Strike = { serial: ++serial, actor: right ? 0 : 1, fast, special }
    if (locked) pending = hit
    else play(hit)
  }

  function clear() {
    cancel?.()
    previousHit = -Infinity
    pending = null
    locked = false
    render(null, false)
  }

  return { strike, clear }
}
