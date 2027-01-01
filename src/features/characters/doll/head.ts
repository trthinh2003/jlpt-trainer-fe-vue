import { BufferAttribute, CatmullRomCurve3, Color, Vector3, type BufferGeometry } from 'three'
import type { Paint } from '@/shared/engine/sculpt'
import { bell, ease, rings } from './strands'

let made: { head: BufferGeometry; patch: BufferGeometry } | undefined

/** The head, and the front of it again with coordinates for the painted face. Every doll shares this pair. */
export function chibiHead() {
  if (made) return made
  // Width, height and depth of each section from the crown to the chin.
  const curve = new CatmullRomCurve3([
    [0, .56, 0], [.31, .475, .32], [.474, .31, .465], [.53, .1, .514],
    [.514, -.085, .505], [.463, -.236, .465], [.38, -.335, .397],
    [.254, -.417, .298], [.13, -.47, .178], [.056, -.492, .084], [0, -.5, 0],
  ].map(v => new Vector3(...v)))
  const rows = 50, sides = 64
  const profile = curve.getPoints(rows)
  const head = rings(rows, sides, (t, u) => {
    const { x: width, y, z: depth } = profile[Math.round(rows * t)]
    const s = Math.sin(u), c = Math.cos(u)
    const n = 2 + .85 * ease(-.5, -.19, y) * ease(-.2, .55, c)
    const r = (Math.abs(s) ** n + Math.abs(c) ** n) ** (-1 / n)
    const x = width * s * r
    const bridge = .025 * bell(x, .05) * bell(y + .21, .055)
    const cheek = .016 * bell(Math.abs(x) - .26, .126) * bell(y + .264, .076)
    const forward = .203 * ease(-.23, -.55, y)
    return [x, y, depth * c * r + forward + (bridge + cheek) * Math.max(0, c)]
  })
  const patch = head.clone()
  const p = patch.attributes.position
  const uv = []
  for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / .955, (p.getY(i) + .026) / 1.003)
  patch.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  const indices = patch.index!.array
  const front = []
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] % sides
    if (a < sides / 4 - 1 || a > sides * .75) front.push(indices[i], indices[i + 1], indices[i + 2])
  }
  patch.setIndex(front)
  return made = { head, patch }
}

/** Skin with a soft shadow under the fringe and the chin. The face is a little brighter than the body. */
export function complexion(skin?: string): Paint {
  const tone = skin ? new Color(skin).lerp(new Color('#ffffff'), .3) : new Color('#fff0e0')
  const shadow = skin ? new Color(skin).lerp(new Color('#d57f80'), .7) : new Color('#e39794')
  return (p, color) => {
    const hairline = .115 - .24 * bell(p.x - .01, .103) - .32 * ease(.28, .48, Math.abs(p.x))
    const contact = ease(hairline - .085, hairline + .065, p.y)
    color.lerpColors(tone, shadow, .42 * contact + .28 * ease(-.31, -.48, p.y))
  }
}
