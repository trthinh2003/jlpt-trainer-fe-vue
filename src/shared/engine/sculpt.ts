import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Euler, ExtrudeGeometry, Matrix4, Mesh, Quaternion, Shape, Vector3, type Object3D,
} from 'three'

export type P3 = [number, number, number]
export type Paint = string | ((point: Vector3, color: Color) => void)
export interface Place { at?: P3; turn?: P3; scale?: number | P3 }

/** The shader draws an anime highlight ring on hair and a sharp glint on gems. */
export const surface = { matte: 0, skin: .125, cloth: .25, gem: .5, hair: 1 } as const

/** Same result as three's computeVertexNormals. A doll is built from hundreds of shapes, so this one works on plain arrays. */
export function smoothNormals(geometry: BufferGeometry) {
  const p = geometry.attributes.position.array
  const faces = geometry.index!.array
  const n = new Float32Array(p.length)
  for (let i = 0; i < faces.length; i += 3) {
    const a = faces[i] * 3, b = faces[i + 1] * 3, c = faces[i + 2] * 3
    const x1 = p[c] - p[b], y1 = p[c + 1] - p[b + 1], z1 = p[c + 2] - p[b + 2]
    const x2 = p[a] - p[b], y2 = p[a + 1] - p[b + 1], z2 = p[a + 2] - p[b + 2]
    const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2
    n[a] += x; n[a + 1] += y; n[a + 2] += z
    n[b] += x; n[b + 1] += y; n[b + 2] += z
    n[c] += x; n[c + 1] += y; n[c + 2] += z
  }
  for (let i = 0; i < n.length; i += 3) {
    const length = Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1
    n[i] /= length; n[i + 1] /= length; n[i + 2] /= length
  }
  geometry.setAttribute('normal', new BufferAttribute(n, 3))
  return geometry
}

function assemble(points: number[], faces: number[]) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  geometry.setIndex(faces)
  return smoothNormals(geometry)
}

/** Averages normals per position so outlines stay closed around hard edges. */
function hullNormals(points: ArrayLike<number>, normals: ArrayLike<number>) {
  const hull = new Float32Array(points.length)
  const count = points.length / 3
  // An open hash table from a position to the first vertex there, which keeps the sum.
  const size = 2 ** Math.ceil(Math.log2(count * 2 + 2))
  const table = new Int32Array(size).fill(-1)
  const grid = new Int32Array(points.length)
  for (let i = 0; i < grid.length; i++) grid[i] = Math.round(points[i] * 2000)
  const owner = new Uint32Array(count)
  for (let i = 0, at = 0; i < count; i++, at += 3) {
    let slot = (Math.imul(grid[at], 73856093) ^ Math.imul(grid[at + 1], 19349663) ^ Math.imul(grid[at + 2], 83492791)) & (size - 1)
    let first = table[slot]
    while (first >= 0 && (grid[first] !== grid[at] || grid[first + 1] !== grid[at + 1] || grid[first + 2] !== grid[at + 2]))
      first = table[slot = (slot + 1) & (size - 1)]
    if (first < 0) first = table[slot] = at
    owner[i] = first
    hull[first] += normals[at]; hull[first + 1] += normals[at + 1]; hull[first + 2] += normals[at + 2]
  }
  for (let i = 0, at = 0; i < count; i++, at += 3) {
    const first = owner[i]
    if (first === at) {
      const length = Math.sqrt(hull[at] ** 2 + hull[at + 1] ** 2 + hull[at + 2] ** 2) || 1
      hull[at] /= length; hull[at + 1] /= length; hull[at + 2] /= length
    } else { hull[at] = hull[first]; hull[at + 1] = hull[first + 1]; hull[at + 2] = hull[first + 2] }
  }
  return hull
}

interface Part { position: ArrayLike<number>; normal: ArrayLike<number>; hull: Float32Array; color: Float32Array; index: ArrayLike<number> }
const origin: Place = {}

/** Collects painted shapes and merges them into one draw call. */
export class Sculpt {
  private readonly parts: Part[] = []

  add(shape: BufferGeometry, paint: Paint, place: Place = origin, finish: number = surface.matte) {
    const { at = [0, 0, 0], turn = [0, 0, 0], scale = 1 } = place
    if (place.at || place.turn || place.scale) {
      const size = typeof scale === 'number' ? [scale, scale, scale] : scale
      shape.applyMatrix4(new Matrix4().compose(
        new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(...size as P3)))
    }
    const position = shape.attributes.position.array
    const normal = shape.attributes.normal.array
    const count = position.length / 3
    const colors = new Float32Array(count * 4)
    const shade = shape.attributes.shade?.array
    const point = new Vector3()
    const color = new Color()
    if (typeof paint === 'string') color.set(paint)
    for (let i = 0; i < count; i++) {
      if (typeof paint !== 'string') paint(point.set(position[i * 3], position[i * 3 + 1], position[i * 3 + 2]), color)
      const dark = shade ? shade[i * 2] : 1
      colors[i * 4] = color.r * dark
      colors[i * 4 + 1] = color.g * dark
      colors[i * 4 + 2] = color.b * dark
      // Hair carries the profile of its strand above 1, which shapes the highlight.
      colors[i * 4 + 3] = finish + (shade && finish === surface.hair ? shade[i * 2 + 1] : 0)
    }
    const hull = hullNormals(position, normal)
    // The dark layer of loose leaves sits under them. Outside, it would cover them.
    if (shape.userData.under) for (let i = 0; i < hull.length; i++) hull[i] *= -1
    const index = shape.index?.array ?? Uint32Array.from({ length: count }, (_, i) => i)
    this.parts.push({ position, normal, hull, color: colors, index })
    shape.dispose()
    return this
  }

  /** Takes the last shapes away again, or all of them, so a costume can replace part of another one. */
  drop(count = this.parts.length) {
    this.parts.length -= count
  }

  build() {
    if (!this.parts.length) return null
    const count = this.parts.reduce((sum, part) => sum + part.position.length / 3, 0)
    const join = (key: 'position' | 'normal' | 'hull' | 'color', size: number) => {
      const all = new Float32Array(count * size)
      let at = 0
      for (const part of this.parts) {
        all.set(part[key], at)
        at += part[key].length
      }
      return new BufferAttribute(all, size)
    }
    const index = new Uint32Array(this.parts.reduce((sum, part) => sum + part.index.length, 0))
    let at = 0
    let first = 0
    for (const part of this.parts) {
      for (let i = 0; i < part.index.length; i++) index[at++] = part.index[i] + first
      first += part.position.length / 3
    }
    const merged = new BufferGeometry()
    merged.setAttribute('position', join('position', 3))
    merged.setAttribute('normal', join('normal', 3))
    merged.setAttribute('hull', join('hull', 3))
    merged.setAttribute('color', join('color', 4))
    merged.setIndex(new BufferAttribute(index, 1))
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
  /** Point the flat side faces. */
  around?: P3
  steps?: number
  sides?: number
}

/** A tapered strand. */
export function lock(path: P3[], widths: number[], { flat = .42, around = [0, 0, 0], steps = 14, sides = 10 }: Lock = {}) {
  const curve = new CatmullRomCurve3(path.map(p => new Vector3(...p)))
  const center = new Vector3(...around)
  const points: number[] = []
  const faces: number[] = []
  const out = new Vector3()
  const side = new Vector3()
  for (let j = 0; j <= steps; j++) {
    const t = j / steps
    const p = curve.getPoint(t)
    const tangent = curve.getTangent(t)
    out.copy(p).sub(center)
    out.addScaledVector(tangent, -out.dot(tangent)).normalize()
    side.crossVectors(tangent, out)
    const slot = t * (widths.length - 1)
    const k = Math.min(widths.length - 2, Math.floor(slot))
    const eased = (slot - k) ** 2 * (3 - 2 * (slot - k))
    const width = Math.max(.0015, widths[k] + (widths[k + 1] - widths[k]) * eased)
    for (let i = 0; i < sides; i++) {
      const u = 2 * Math.PI * i / sides
      const a = Math.cos(u) * width
      const b = Math.sin(u) * width * flat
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
  return assemble(points, faces)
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
