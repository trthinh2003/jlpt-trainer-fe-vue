/** Right and ahead for each walking key. */
export const ways: Record<string, readonly [number, number]> = {
  KeyW: [0, 1], KeyS: [0, -1], KeyA: [-1, 0], KeyD: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
}
const letters: Record<string, string> = { w: 'KeyW', ư: 'KeyW', a: 'KeyA', ă: 'KeyA', â: 'KeyA', s: 'KeyS', d: 'KeyD', đ: 'KeyD', e: 'KeyE', ê: 'KeyE', c: 'KeyC' }

/** Vietnamese typing tools replace some letters and send them without a key code, such as ư for W. */
export const codeOf = ({ code, key }: Pick<KeyboardEvent, 'code' | 'key'>) => code || letters[key.toLowerCase()] || ''

/** Typing tools may keep the release of a replaced key to themselves. Without repeats, such a key counts as released. */
const patience = 700

export function createWalkingKeys() {
  const held = new Map<string, number>()
  return {
    press(event: Pick<KeyboardEvent, 'code' | 'key'>, now: number) {
      const code = codeOf(event)
      if (!ways[code]) return false
      held.set(code, event.code ? Infinity : now + patience)
      return true
    },
    release(event: Pick<KeyboardEvent, 'code' | 'key'>) { held.delete(codeOf(event)) },
    clear() { held.clear() },
    direction(now: number): [number, number] {
      let x = 0, y = 0
      for (const [code, until] of held) {
        if (until < now) held.delete(code)
        else {
          x += ways[code][0]
          y += ways[code][1]
        }
      }
      return [x, y]
    },
  }
}
