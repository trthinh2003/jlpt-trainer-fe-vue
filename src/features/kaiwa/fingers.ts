/** From the middle of the stick to its edge, in pixels. */
export const ring = 54
/** How fast to go: not at all, walk, run or dash. */
export type Tempo = 0 | 1 | 2 | 3
export interface Stick { x: number; y: number; dx: number; dy: number; tempo: Tempo }
interface Finger { role: 'walk' | 'look' | 'rest'; x: number; y: number; fromX: number; fromY: number; far: number }
interface Area { width: number; height: number }

/** The first finger on the left walks from wherever it lands. Every other finger looks around, and two of them zoom. */
export function createFingers(look: (dx: number, dy: number) => void, zoom: (ratio: number) => void) {
  const held = new Map<number, Finger>()
  const all = (role: Finger['role']) => [...held.values()].filter(finger => finger.role === role)
  const spread = ([a, b]: Finger[]) => Math.hypot(a.x - b.x, a.y - b.y)

  function press(id: number, x: number, y: number, { width, height }: Area) {
    held.delete(id)
    const walks = x < width * .45 && y > height * .3 && !all('walk').length && !all('rest').length
    held.set(id, { role: walks ? 'walk' : 'look', x, y, fromX: x, fromY: y, far: 0 })
  }
  return {
    press,
    /** A finger whose start got lost, as when the phone turns, simply starts here. */
    move(id: number, x: number, y: number, area: Area) {
      const finger = held.get(id)
      if (!finger) return press(id, x, y, area)
      const looking = all('look'), pinch = finger.role === 'look' && looking.length > 1
      const before = pinch ? spread(looking) : 0, dx = x - finger.x, dy = y - finger.y
      finger.x = x
      finger.y = y
      finger.far = Math.max(finger.far, Math.hypot(x - finger.fromX, y - finger.fromY))
      if (pinch) {
        // The finger that holds still takes part as well, so lifting it is no tap.
        for (const one of looking) one.far = Infinity
        const after = spread(looking)
        if (before > 20 && after > 20) zoom(before / after)
      } else if (finger.role === 'look') look(dx, dy)
    },
    has: (id: number) => held.has(id),
    lift(id: number) { held.delete(id) },
    clear() { held.clear() },
    /** The walking finger does nothing more until it lands again. */
    stay() { for (const finger of all('walk')) finger.role = 'rest' },
    /** How far this finger has been from where it landed. */
    moved: (id: number) => held.get(id)?.far ?? 0,
    get looking() { return !!all('look').length },
    get stick(): Stick | undefined {
      const [finger] = all('walk')
      if (!finger) return
      const dx = finger.x - finger.fromX, dy = finger.y - finger.fromY, far = Math.hypot(dx, dy) / ring
      const shown = Math.min(1, 1 / (far || 1))
      return { x: finger.fromX, y: finger.fromY, dx: dx * shown, dy: dy * shown, tempo: far < .14 ? 0 : far < .6 ? 1 : far < 1.6 ? 2 : 3 }
    },
  }
}
