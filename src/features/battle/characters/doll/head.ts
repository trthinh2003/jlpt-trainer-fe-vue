import { BufferAttribute, BufferGeometry, Color, type Vector3 } from 'three'
import { browArea, faceArea } from './face'
import { ball, type P3, type Paint } from '../../engine/sculpt'

/** Half sizes of the toy-like rounded head, then how square its parts are. Everything on the head is placed with `onHead`. */
export const skull = { x: .54, y: .525, z: .54, square: 2.3, low: .488, front: 2.75, jaw: 2.08 }

/** The chin sits higher than the crown, with a soft wide jaw and full cheeks. */
const tall = (y: number) => y < 0 ? skull.low : skull.y
const chin = (y: number) => y < 0 ? (y / skull.low) ** 2 : 0
const hill = (x: number, middle: number, width: number) => Math.exp(-(((x - middle) / width) ** 2))
const widthAt = (y: number) => (1 - .3 * chin(y)) * (1 + .055 * hill(y, -.23, .15))
const depthAt = (y: number) => 1 - .1 * chin(y)
const ringAt = (y: number) => {
  const n = y < 0 ? skull.jaw : skull.square
  return (1 - Math.min(1, Math.abs(y / tall(y))) ** n) ** (1 / n)
}
/** A small chin, and a faint dip at the eyes, so the far side of the face has a contour when it turns away. */
const relief = (x: number, y: number) => .034 * hill(y, -.37, .075) * hill(x, 0, .13) - .012 * hill(y, -.04, .1) * hill(Math.abs(x), .36, .12)

/** Horizontal outline of the head. The front is flatter than the back, which keeps the far eye open in a turned face. */
function rim(azimuth: number, y: number, ring = ringAt(y)): [number, number] {
  const s = Math.sin(azimuth)
  const c = Math.cos(azimuth)
  const n = c > 0 ? skull.front : skull.square
  const reach = ring / (Math.abs(s / skull.x) ** n + Math.abs(c / skull.z) ** n) ** (1 / n)
  const x = s * reach * widthAt(y)
  return [x, c * reach * depthAt(y) + (c > 0 ? relief(x, y) * Math.min(1, c * 3) : 0)]
}

/** Point on the head at an azimuth (0 faces forward, positive is the character's left) and height. */
export function onHead(azimuth: number, y: number, lift = 0): P3 {
  const [x, z] = rim(azimuth, y, ringAt(Math.sign(y) * Math.min(.985 * tall(y), Math.abs(y))))
  const p: P3 = [x, y, z]
  const slope = Math.hypot(p[0], p[1] * .9, p[2]) || 1
  return [p[0] + p[0] / slope * lift, y + p[1] * .9 / slope * lift, p[2] + p[2] / slope * lift]
}

export function headShape() {
  const shape = ball(skull.x, skull.y, skull.z, skull.square, 40)
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) < 0 ? p.getY(i) / skull.y * skull.low : p.getY(i)
    const [x, z] = rim(Math.atan2(p.getX(i), p.getZ(i)), y)
    p.setXYZ(i, x, y, z)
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
  const { left, right, bottom } = faceArea
  const { top } = browArea
  const n = skull.front
  const steps = 32
  const points: number[] = []
  const faces: number[] = []
  for (let j = 0; j <= steps; j++) for (let i = 0; i <= steps; i++) {
    const x = left + (right - left) * i / steps
    const y = bottom + (top - bottom) * j / steps
    const rest = ringAt(y) ** n - Math.abs(x / widthAt(y) / skull.x) ** n
    points.push(x, y, Math.max(0, rest) ** (1 / n) * skull.z * depthAt(y) + relief(x, y) + .006)
    if (i < steps && j < steps) {
      const a = j * (steps + 1) + i
      faces.push(a, a + 1, a + steps + 1, a + 1, a + steps + 2, a + steps + 1)
    }
  }
  const patch = new BufferGeometry()
  patch.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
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
    points.push(...onHead(u, line + (skull.y * .985 - line) * Math.sin(t * Math.PI / 2), j ? lift * (1 + 1.1 * t) : -.01))
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < around; i++) {
    const a = j * around + i
    const b = j * around + (i + 1) % around
    faces.push(a, b, a + around, b, b + around, a + around)
  }
  const top = points.length / 3
  points.push(0, skull.y + lift * 2.05, 0)
  for (let i = 0; i < around; i++) faces.push(rows * around + i, rows * around + (i + 1) % around, top)
  const shell = new BufferGeometry()
  shell.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  shell.setIndex(faces)
  shell.computeVertexNormals()
  return shell
}
