import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Euler, ExtrudeGeometry, Matrix4, Mesh, Quaternion, Shape, Vector3, type Object3D,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type P3 = [number, number, number]
export type Paint = string | ((point: Vector3, color: Color) => void)
export interface Place { at?: P3; turn?: P3; scale?: number | P3 }

/** The shader draws an anime highlight ring on hair and a sharp glint on gems. */
export const surface = { matte: 0, skin: .125, cloth: .25, gem: .5, hair: 1 } as const

function assemble(points: number[], faces: number[]) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

/** Averages normals per position so outlines stay closed around hard edges. */
function hullNormals(geometry: BufferGeometry) {
  const { position, normal } = geometry.attributes
  const points = position.array
  const normals = normal.array
  const hull = new Float32Array(points.length)
  // Offset of the first vertex at each position, where the sum is kept. Runs for every vertex
  // of a scene, so the key is one exact number (unique within 50 units of the origin).
  const seen = new Map<number, number>()
  const owner = new Uint32Array(position.count)
  for (let i = 0, at = 0; i < owner.length; i++, at += 3) {
    const key = Math.round(points[at] * 2000) +
      200003 * (Math.round(points[at + 1] * 2000) + 200003 * Math.round(points[at + 2] * 2000))
    const first = seen.get(key) ?? at
    if (first === at) seen.set(key, at)
    owner[i] = first
    for (let axis = 0; axis < 3; axis++) hull[first + axis] += normals[at + axis]
  }
  for (const at of seen.values()) {
    const length = Math.hypot(hull[at], hull[at + 1], hull[at + 2]) || 1
    for (let axis = 0; axis < 3; axis++) hull[at + axis] /= length
  }
  owner.forEach((first, i) => { if (first !== i * 3) hull.copyWithin(i * 3, first, first + 3) })
  return new BufferAttribute(hull, 3)
}

/** Collects painted shapes and merges them into one draw call. */
export class Sculpt {
  private readonly parts: BufferGeometry[] = []

  add(shape: BufferGeometry, paint: Paint, place: Place = {}, finish: number = surface.matte) {
    const { at = [0, 0, 0], turn = [0, 0, 0], scale = 1 } = place
    const size = typeof scale === 'number' ? [scale, scale, scale] : scale
    const part = new BufferGeometry()
    part.setAttribute('position', shape.attributes.position.clone())
    part.setAttribute('normal', shape.attributes.normal.clone())
    const count = part.attributes.position.count
    part.setIndex(shape.index ? shape.index.clone() : [...Array(count).keys()])
    part.applyMatrix4(new Matrix4().compose(
      new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(...size as P3)))
    part.setAttribute('hull', hullNormals(part))
    const colors = new Float32Array(count * 4)
    const shade = shape.attributes.shade
    const point = new Vector3()
    const color = new Color()
    if (typeof paint === 'string') color.set(paint)
    for (let i = 0; i < count; i++) {
      if (typeof paint !== 'string') paint(point.fromBufferAttribute(part.attributes.position, i), color)
      color.toArray(colors, i * 4)
      if (shade) for (let c = 0; c < 3; c++) colors[i * 4 + c] *= shade.getX(i)
      // Hair carries the profile of its strand above 1, which shapes the highlight.
      colors[i * 4 + 3] = finish + (shade && finish === surface.hair ? shade.getY(i) : 0)
    }
    part.setAttribute('color', new BufferAttribute(colors, 4))
    this.parts.push(part)
    shape.dispose()
    return this
  }

  build() {
    if (!this.parts.length) return null
    const merged = mergeGeometries(this.parts)
    for (const part of this.parts) part.dispose()
    return merged
  }
}

/** Vertical gradient in the space of the finished part. */
export function fade(top: string, bottom: string, from: number, to: number): Paint {
  const a = new Color(top)
  const b = new Color(bottom)
  return (point, color) => color.lerpColors(a, b, Math.min(1, Math.max(0, (from - point.y) / (from - to))))
}

const signedPower = (value: number, power: number) => Math.sign(value) * Math.abs(value) ** power

/** Rounded box with `square` 2 (ellipsoid) and up (closer to a cube). */
export function ball(rx: number, ry = rx, rz = rx, square = 2, segments = 24) {
  const rows = Math.max(6, Math.round(segments * .6))
  const points: number[] = []
  const faces: number[] = []
  for (let j = 0; j <= rows; j++) {
    const v = Math.PI * j / rows
    for (let i = 0; i < segments; i++) {
      const u = 2 * Math.PI * i / segments
      const d = [Math.sin(v) * Math.sin(u), Math.cos(v), Math.sin(v) * Math.cos(u)]
      const r = (Math.abs(d[0]) ** square + Math.abs(d[1]) ** square + Math.abs(d[2]) ** square) ** (-1 / square)
      points.push(d[0] * r * rx, d[1] * r * ry, d[2] * r * rz)
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < segments; i++) {
    const a = j * segments + i
    const b = j * segments + (i + 1) % segments
    if (j) faces.push(a, a + segments, b)
    if (j < rows - 1) faces.push(b, a + segments, b + segments)
  }
  return assemble(points, faces)
}

interface Turned { square?: number; segments?: number; depth?: number; smooth?: number; pleats?: number; pleat?: number }

/** Spins [radius, y] pairs from top to bottom. Squared sections give the blocky toy look, pleats fold the hem. */
export function turned(profile: [number, number][], options: Turned = {}) {
  const { square = 2, segments = 24, depth = 1, smooth = 0, pleats = 0, pleat = 0 } = options
  const curve = new CatmullRomCurve3(profile.map(([r, y]) => new Vector3(r, y)), false, 'centripetal')
  const rows = smooth ? curve.getPoints(smooth).map(p => [Math.max(0, p.x), p.y]) : profile
  const widest = Math.max(...rows.map(row => row[0]))
  const points: number[] = []
  const faces: number[] = []
  for (const [r, y] of rows) for (let i = 0; i < segments; i++) {
    const u = 2 * Math.PI * i / segments
    const fold = 1 + pleat * Math.cos(pleats * u) * (r / widest) ** 3
    points.push(
      signedPower(Math.sin(u), 2 / square) * r * fold, y, signedPower(Math.cos(u), 2 / square) * r * fold * depth)
  }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < segments; i++) {
    const a = j * segments + i
    const b = j * segments + (i + 1) % segments
    faces.push(a, a + segments, b, b, a + segments, b + segments)
  }
  return assemble(points, faces)
}

interface Lock {
  flat?: number
  /** Point the flat side faces, or 'axis' for hair that hangs around the body. */
  around?: P3 | 'axis'
  steps?: number
  sides?: number
  /** Combs grooves into the strand and darkens its edges, so neighboring locks read apart. */
  combed?: boolean
}

/** A tapered strand. */
export function lock(path: P3[], widths: number[], { flat = .42, around = [0, 0, 0], steps = 14, combed = false, sides = combed ? 18 : 10 }: Lock = {}) {
  const curve = new CatmullRomCurve3(path.map(p => new Vector3(...p)))
  const center = around === 'axis' ? null : new Vector3(...around)
  const points: number[] = []
  const shades: number[] = []
  const faces: number[] = []
  const out = new Vector3()
  const side = new Vector3()
  for (let j = 0; j <= steps; j++) {
    const t = j / steps
    const p = curve.getPoint(t)
    const tangent = curve.getTangent(t)
    if (center) out.copy(p).sub(center)
    else out.set(p.x, 0, p.z)
    out.addScaledVector(tangent, -out.dot(tangent)).normalize()
    side.crossVectors(tangent, out)
    const slot = t * (widths.length - 1)
    const k = Math.min(widths.length - 2, Math.floor(slot))
    const eased = (slot - k) ** 2 * (3 - 2 * (slot - k))
    const width = Math.max(.0015, widths[k] + (widths[k + 1] - widths[k]) * eased)
    for (let i = 0; i < sides; i++) {
      const u = 2 * Math.PI * i / sides
      const across = Math.cos(u)
      const groove = combed ? Math.max(0, Math.cos(across * 7.6)) * (1 - across * across) : 0
      const a = across * width
      const b = Math.sin(u) * width * flat * (1 - .16 * groove)
      if (combed) shades.push(1 - .1 * groove - .3 * across ** 6 - (Math.sin(u) < -.2 ? .12 : 0), Math.sin(u) > 0 ? Math.sqrt(1 - across * across) : 0)
      points.push(p.x + side.x * a + out.x * b, p.y + side.y * a + out.y * b, p.z + side.z * a + out.z * b)
    }
  }
  for (let j = 0; j < steps; j++) for (let i = 0; i < sides; i++) {
    const a = j * sides + i
    const b = j * sides + (i + 1) % sides
    faces.push(a, a + sides, b, b, a + sides, b + sides)
  }
  for (let i = 1; i < sides - 1; i++) {
    const end = steps * sides
    faces.push(0, i, i + 1, end, end + i + 1, end + i)
  }
  const strand = assemble(points, faces)
  if (combed) strand.setAttribute('shade', new BufferAttribute(new Float32Array(shades), 2))
  return strand
}

export const mirror = (path: P3[], side: number): P3[] => path.map(([x, y, z]) => [x * side, y, z])

/** Flat ornament with rounded edges, centered on its own depth. */
export function plate(shape: Shape, depth = .04, bevel = .012) {
  const geometry = new ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10,
  })
  return geometry.translate(0, 0, -depth / 2)
}

export function star(radius: number, points = 5, inner = .5) {
  const shape = new Shape()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? radius * inner : radius
    const a = Math.PI * i / points
    if (i) shape.lineTo(Math.sin(a) * r, Math.cos(a) * r)
    else shape.moveTo(0, r)
  }
  shape.closePath()
  return shape
}

export function heart(size: number) {
  const s = size
  return new Shape().moveTo(0, -s)
    .bezierCurveTo(-s * 2, s * .25, -s * .95, s * 1.45, 0, s * .55)
    .bezierCurveTo(s * .95, s * 1.45, s * 2, s * .25, 0, -s)
}

export function moon(radius: number) {
  return new Shape().absarc(0, 0, radius, .75, Math.PI * 2 - .75, false)
    .quadraticCurveTo(-radius * .12, 0, Math.cos(.75) * radius, Math.sin(.75) * radius)
}

export function petal(size: number) {
  return new Shape().moveTo(0, 0).bezierCurveTo(-size * .85, size * .45, -size * .5, size * 1.15, -size * .12, size)
    .lineTo(0, size * .84).lineTo(size * .12, size).bezierCurveTo(size * .5, size * 1.15, size * .85, size * .45, 0, 0)
}

export function leaf(size: number) {
  return new Shape().moveTo(0, 0).quadraticCurveTo(-size * .55, size * .55, 0, size * 1.3)
    .quadraticCurveTo(size * .55, size * .55, 0, 0)
}

export function releaseTree(root: Object3D) {
  root.traverse(node => { if (node instanceof Mesh) (node.geometry as BufferGeometry).dispose() })
}
