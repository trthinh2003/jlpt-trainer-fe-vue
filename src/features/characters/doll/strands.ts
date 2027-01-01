import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Vector3 } from 'three'
import { smoothNormals, surface, type P3, type Paint, type Sculpt } from '@/shared/engine/sculpt'
import type { Hair } from './designs'

const tau = Math.PI * 2
export const bell = (x: number, width: number) => Math.exp(-((x / width) ** 2))
export const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Closed rings of points joined into a tube. */
function weave(vertices: Float32Array, sides: number) {
  const last = vertices.length / 3 - sides
  const faces = new Uint16Array(last * 6)
  for (let a = 0, at = 0; a < last; a++, at += 6) {
    const b = a % sides === sides - 1 ? a - sides + 1 : a + 1
    faces[at] = a; faces[at + 1] = a + sides; faces[at + 2] = b
    faces[at + 3] = b; faces[at + 4] = a + sides; faces[at + 5] = b + sides
  }
  const mesh = new BufferGeometry()
  mesh.setAttribute('position', new BufferAttribute(vertices, 3))
  mesh.setIndex(new BufferAttribute(faces, 1))
  return smoothNormals(mesh)
}

export function rings(rows: number, sides: number, point: (t: number, angle: number) => P3) {
  const vertices = new Float32Array((rows + 1) * sides * 3)
  for (let j = 0, at = 0; j <= rows; j++) for (let i = 0; i < sides; i++, at += 3) vertices.set(point(j / rows, tau * i / sides), at)
  return weave(vertices, sides)
}

/** Center of the strand and its half width. */
export type Section = [number, number, number, number]

const sides = 16
const round = Array.from({ length: sides }, (_, i) => [Math.sin(tau * i / sides), Math.cos(tau * i / sides)])

export function strand(rows: Section[], flat: number, normal: P3 | 'scalp', steps = 24) {
  const line = new CatmullRomCurve3(rows.map(([x, y, z]) => new Vector3(x, y, z)), false, 'catmullrom', .5)
  const width = new CatmullRomCurve3(rows.map((r, i) => new Vector3(r[3], i)), false, 'catmullrom', .5)
  const axis = normal === 'scalp' ? new Vector3() : new Vector3(...normal)
  const across = new Vector3(), out = new Vector3(), tangent = new Vector3(), center = new Vector3(), size = new Vector3()
  const vertices = new Float32Array((steps + 1) * sides * 3)
  const shade = new Float32Array((steps + 1) * sides * 2)
  for (let j = 0, at = 0, tone = 0; j <= steps; j++) {
    const t = j / steps
    line.getPoint(t, center)
    line.getTangent(t, tangent)
    if (normal === 'scalp') axis.set(center.x, center.y - .067, center.z + .029).normalize()
    across.crossVectors(axis, tangent).normalize()
    out.crossVectors(tangent, across)
    const radius = Math.max(.0004, width.getPoint(t, size).x * (1 - .57 * ease(.67, 1, t)))
    const part = normal === 'scalp' ? .2 * bell(center.x, .026) : 0
    for (const [a, b] of round) {
      const groove = .5 + .5 * Math.cos(12 * a + 2 * t)
      const wide = a * radius, deep = b * flat * radius * (1 - .057 * groove)
      vertices[at++] = center.x + across.x * wide + out.x * deep
      vertices[at++] = center.y + across.y * wide + out.y * deep
      vertices[at++] = center.z + across.z * wide + out.z * deep
      shade[tone++] = 1 - .36 * a ** 4 - .085 * groove - (normal === 'scalp' ? .16 * a * a + part : 0)
      shade[tone++] = Math.max(0, b) * (1 - .25 * groove)
    }
  }
  const mesh = weave(vertices, sides)
  mesh.setAttribute('shade', new BufferAttribute(shade, 2))
  return mesh
}

/** Roots catch the light. With `from` and `to`, the ends are dipped in the tip color between those heights. */
export function dye(hair: Hair, from = 0, to = 0): Paint {
  const [light, base, blend, tip] = [hair.light, hair.base, hair.blend, hair.tip].map(tone => new Color(tone))
  const span = to - from
  return (p, color) => {
    color.lerpColors(base, light, .17 + .83 * ease(-.18, .64, p.y))
    if (span) color.lerp(blend, ease(from, from + .59 * span, p.y)).lerp(tip, ease(from + .47 * span, to, p.y))
  }
}

/** Hair shell around the head at an azimuth (0 faces forward, positive is the character's left). */
export function shell(azimuth: number, y: number, lift = 0): P3 {
  const r = lift + (y > .1 ? .605 * Math.sqrt(Math.max(.02, 1 - ((y - .1) / .565) ** 2)) : .605 - .35 * (y - .1) ** 2)
  return [Math.sin(azimuth) * r * .96, y, Math.cos(azimuth) * r]
}

/** The cap under every hairstyle, open at the face. */
export function crown() {
  const shade: number[] = []
  const cap = rings(32, 64, (t, u) => {
    const back = ease(.6, 1.54, Math.min(u, tau - u))
    shade.push(1 - back * (.2 * ease(.05, .4, t) + .22 * t ** 3), .2)
    const theta = t * (1.18 + 1.33 * back)
    const radius = Math.sin(theta) * (.556 + .042 * back + .03 * back * t) * (1 - .38 * ease(.925, 1, t))
    return [Math.sin(u) * radius, .067 + .6 * Math.cos(theta) + .026 * ease(.935, 1, t),
      Math.cos(u) * radius * 1.035 - .029]
  })
  cap.setAttribute('shade', new BufferAttribute(new Float32Array(shade), 2))
  return cap
}

/** Azimuth at the crown, in the middle and at the tip, height of the tip, width, and how far the strand floats. */
export type Bang = [number, number, number, number, number, number?]

export function bangs(head: Sculpt, paint: Paint, list: Bang[], blunt = false) {
  for (const [top, middle, tip, end, width, lift = 0] of list) {
    const at = (azimuth: number, y: number, w: number): Section => [...shell(azimuth, y, lift * ease(.62, .3, y)), width * w]
    const rows = [at(top, .62, .45), at(mix(top, middle, .55), .51, 1), at(middle, .31, .95), at(mix(middle, tip, .55), mix(.31, end, .55), blunt ? .92 : .7)]
    if (blunt) rows.push(at(mix(middle, tip, .9), mix(.31, end, .88), .86))
    rows.push(at(tip, end, 0))
    head.add(strand(rows, .5, [Math.sin(middle) * .9, .42, Math.cos(middle)]), paint, {}, surface.hair)
  }
}

export interface Hang { spread?: number; curl?: number; wave?: number; lean?: number; lift?: number; blunt?: boolean; top?: number; flat?: number }

/** A strand that follows the head and then hangs free, down to `end`. */
export function hang(azimuth: number, end: number, width: number, { spread = 0, curl = 0, wave = 0, lean = 0, lift = 0, blunt = false, top = .6, flat = .42 }: Hang = {}) {
  const rows: Section[] = []
  const add = (y: number, w: number, k = 0, sway = 0) => {
    const [x, , z] = shell(azimuth + lean * k + sway, Math.max(-.3, y), lift + (spread * k + curl * ease(.55, 1, k)) * .56)
    rows.push([x, y, z, width * w])
  }
  add(top, .5)
  add(mix(top, .1, .35), .92)
  add(.1, 1)
  const start = Math.min(-.02, Math.max(-.22, end + .28))
  add(start, 1)
  const steps = end < -.7 ? 4 : 2
  for (let i = 1; i <= steps; i++) {
    const k = i / (steps + 1)
    add(mix(start, end, k), blunt ? 1 - .1 * k : 1 - .62 * k ** 1.6, k, wave * (i % 2 ? 1 : -1))
  }
  if (blunt) add(mix(start, end, .94), .84, .94)
  add(end, 0, 1)
  return strand(rows, flat, [Math.sin(azimuth), .06, Math.cos(azimuth)], Math.round(16 + 16 * (top - end)))
}

/** A lock that lies on the head down to `end`, where its tip flicks away by `reach`. */
export function flick(azimuth: number, end: number, width: number, reach: number, lift = 0, twist = 0) {
  const at = (k: number, w: number, out = 0): Section => [...shell(azimuth + twist * k * k, mix(.6, end, k), lift * ease(0, .5, k) + reach * out), width * w]
  return strand([at(0, .45), at(.3, .9), at(.6, 1), at(.8, .82, .1), at(.92, .5, .42), at(1, 0, 1)], .46, [Math.sin(azimuth), .1, Math.cos(azimuth)], 26)
}

/** A thick spike. `rise` turns it up or down, `twist` sideways, and `bend` curls the tip. */
export function tuft(azimuth: number, y: number, length: number, width: number, rise: number, twist = 0, bend = 0) {
  const root = new Vector3(...shell(azimuth, y, -.02))
  const out = new Vector3(root.x, (root.y - .067) * .6, root.z + .029).normalize()
  const side = new Vector3(Math.cos(azimuth), 0, -Math.sin(azimuth))
  const way = out.clone().addScaledVector(side, twist)
  way.y += rise
  way.normalize()
  const at = (k: number, w: number): Section => {
    const p = root.clone().addScaledVector(way, length * k)
    return [p.x, p.y + bend * k * k, p.z, width * w]
  }
  const normal = new Vector3(0, 1, 0).addScaledVector(way, -way.y)
  if (normal.length() < .75) normal.set(out.x * .5, .1, y > .3 ? 1 : out.z)
  return { mesh: strand([at(-.4, .85), at(0, 1), at(.33, .72), at(.68, .36), at(1, 0)], .62, normal.toArray() as P3, 22), root, tip: new Vector3(...at(1, 0).slice(0, 3)) }
}

/** Runs the hair colors along one tuft, so every tip glows. */
export function glow(hair: Hair, root: Vector3, tip: Vector3): Paint {
  const [light, base, blend, end] = [hair.light, hair.base, hair.blend, hair.tip].map(tone => new Color(tone))
  const axis = tip.clone().sub(root)
  const length = axis.lengthSq()
  const along = new Vector3()
  return (p, color) => {
    const t = along.copy(p).sub(root).dot(axis) / length
    color.lerpColors(base, light, .15 + .55 * ease(-.1, .64, p.y)).lerp(blend, ease(.0, .55, t)).lerp(end, .8 * ease(.4, 1, t))
  }
}
