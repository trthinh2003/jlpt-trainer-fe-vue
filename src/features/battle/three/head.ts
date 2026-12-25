import { BufferAttribute, BufferGeometry, Color, type Vector3 } from 'three'
import { faceArea } from './face'
import { ball, type P3, type Paint } from './sculpt'

/** Half sizes of the toy-like rounded head. Everything on the head is placed with `onHead`. */
export const skull = { x: .565, y: .525, z: .54, square: 2.4 }

const chin = (y: number) => y < 0 ? (y / skull.y) ** 2 : 0
const widthAt = (y: number) => (1 - .25 * chin(y)) * (1 + .035 * Math.exp(-(((y + .16) / .13) ** 2)))
const depthAt = (y: number) => 1 - .14 * chin(y)

/** Point on the head at an azimuth (0 faces forward, positive is the character's left) and height. */
export function onHead(azimuth: number, y: number, lift = 0): P3 {
  const n = skull.square
  const level = Math.min(.985, Math.abs(y / skull.y))
  const ring = (1 - level ** n) ** (1 / n)
  const s = Math.sin(azimuth)
  const c = Math.cos(azimuth)
  const reach = ring / (Math.abs(s / skull.x) ** n + Math.abs(c / skull.z) ** n) ** (1 / n)
  const p: P3 = [s * reach * widthAt(y), y, c * reach * depthAt(y)]
  const slope = Math.hypot(p[0], p[1] * .9, p[2]) || 1
  return [p[0] + p[0] / slope * lift, y + p[1] * .9 / slope * lift, p[2] + p[2] / slope * lift]
}

export function headShape() {
  const shape = ball(skull.x, skull.y, skull.z, skull.square, 40)
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    p.setXYZ(i, p.getX(i) * widthAt(y), y, p.getZ(i) * depthAt(y))
  }
  shape.computeVertexNormals()
  return shape
}

/** Skin with a soft shadow where the fringe falls. */
export function skinPaint(skin: string, shadow: string): Paint {
  const a = new Color(skin)
  const b = new Color(shadow)
  return (point: Vector3, color: Color) =>
    color.lerpColors(a, b, point.z > .1 ? Math.min(1, Math.max(0, (point.y - .06) / .12)) : 0)
}

/** Curved patch that carries the painted face. */
export function facePatch() {
  const { left, right, top, bottom } = faceArea
  const n = skull.square
  const steps = 28
  const points: number[] = []
  const uv: number[] = []
  const faces: number[] = []
  for (let j = 0; j <= steps; j++) for (let i = 0; i <= steps; i++) {
    const x = left + (right - left) * i / steps
    const y = bottom + (top - bottom) * j / steps
    const rest = 1 - Math.abs(x / widthAt(y) / skull.x) ** n - Math.abs(y / skull.y) ** n
    points.push(x, y, Math.max(0, rest) ** (1 / n) * skull.z * depthAt(y) + .006)
    uv.push(i / steps, j / steps)
    if (i < steps && j < steps) {
      const a = j * (steps + 1) + i
      faces.push(a, a + 1, a + steps + 1, a + 1, a + steps + 2, a + steps + 1)
    }
  }
  const patch = new BufferGeometry()
  patch.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  patch.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  patch.setIndex(faces)
  return patch
}

const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Hair shell with an open face. `lift` is the volume above the scalp. */
export function scalp(lift = .065, nape = -.4) {
  const around = 44
  const rows = 12
  const points: number[] = []
  const faces: number[] = []
  for (let j = 0; j <= rows; j++) for (let i = 0; i < around; i++) {
    const u = 2 * Math.PI * i / around
    const a = Math.min(u, 2 * Math.PI - u)
    const line = .34 - .44 * ease(.8, 1.35, a) + (nape + .1) * ease(1.35, 2, a)
    const t = Math.max(0, j - 1) / (rows - 1)
    points.push(...onHead(u, line + (skull.y * .985 - line) * Math.sin(t * Math.PI / 2), j ? lift * (1 + .5 * t) : -.01))
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < around; i++) {
    const a = j * around + i
    const b = j * around + (i + 1) % around
    faces.push(a, b, a + around, b, b + around, a + around)
  }
  const top = points.length / 3
  points.push(0, skull.y + lift * 1.45, 0)
  for (let i = 0; i < around; i++) faces.push(rows * around + i, rows * around + (i + 1) % around, top)
  const shell = new BufferGeometry()
  shell.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  shell.setIndex(faces)
  shell.computeVertexNormals()
  return shell
}
