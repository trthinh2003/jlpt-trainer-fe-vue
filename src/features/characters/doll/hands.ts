import { BufferAttribute, BufferGeometry, Color } from 'three'
import { smooth } from '@/shared/engine/math'
import { surface, type P3 } from '@/shared/engine/sculpt'

/** Bend of the three joints in radians, then the sideways angle. Positive leans to the little finger.
 *  The first joint of the thumb swings it in front of the palm instead, and its angle is positive away from the hand. */
type Finger = [knuckle: number, middle: number, tip: number, side: number]
export type HandShape = [thumb: Finger, index: Finger, middle: Finger, ring: Finger, little: Finger]

const curled: Finger[] = [[1.42, 1.72, .95, .02], [1.45, 1.75, .95, 0], [1.47, 1.72, .92, -.02], [1.5, 1.66, .9, -.05]]
const tucked: Finger = [.62, .95, .75, -.25]

export const handShapes = {
  /** At rest every finger bends a little more than the one before it. */
  relax: [[.3, .22, .18, -.2], [.2, .3, .15, -.05], [.31, .41, .2, -.01], [.42, .5, .24, .03], [.5, .54, .26, .1]],
  open: [[.05, -.04, -.08, .06], [-.05, .07, .04, -.2], [-.02, .06, .03, -.05], [0, .08, .04, .1], [.03, .12, .06, .28]],
  soft: [[.36, .32, .12, -.24], [.08, .24, .12, -.07], [.36, .42, .2, -.01], [.34, .42, .2, .04], [.14, .3, .15, .2]],
  fist: [tucked, ...curled],
  grip: [[.72, .7, .5, -.3], [.98, 1.3, .72, -.02], [1.02, 1.34, .74, 0], [1.06, 1.36, .74, .01], [1.1, 1.36, .74, .02]],
  point: [tucked, [.02, .08, .05, -.03], ...curled.slice(1)],
  peace: [tucked, [-.02, .05, .03, -.2], [-.02, .05, .03, .15], ...curled.slice(2)],
} as const satisfies Record<string, readonly (readonly number[])[]> as unknown as Record<'relax' | 'open' | 'soft' | 'fist' | 'grip' | 'point' | 'peace', HandShape>
export type HandShapeName = keyof typeof handShapes

type V = readonly [number, number, number]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = ([x, y, z]: V): P3 => { const n = Math.hypot(x, y, z); return [x / n, y / n, z / n] }
const cross = (a: V, b: V): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

interface Bone { base: P3; along: P3; hinge: P3; /** The first joint of the thumb turns on another axis. */ swing: P3; lengths: P3; radii: number[]; /** Sideways angle while modelled. */ rest: number }

// A left hand: the wrist at the origin, fingers down, the palm toward -z and the thumb toward -x.
const finger = (base: P3, rest: number, lengths: P3, radii: number[]): Bone => ({
  base, rest, lengths, radii, along: [Math.sin(rest), -Math.cos(rest), 0], hinge: [Math.cos(rest), Math.sin(rest), 0], swing: [Math.cos(rest), Math.sin(rest), 0],
})
const thumbAlong = unit([-.66, -.7, -.28])
const bones: Bone[] = [
  { base: [-.019, -.026, -.007], along: thumbAlong, hinge: unit(cross(thumbAlong, [.86, -.42, -.12])), swing: unit(cross(thumbAlong, [.35, -.1, -1])), rest: 0, lengths: [.034, .024, .022], radii: [.0185, .0162, .0148, .0118] },
  // Modelled wide apart, so that every finger gets a surface of its own.
  finger([-.0335, -.085, .001], -.75, [.027, .019, .017], [.0142, .0136, .0129, .0106]),
  finger([-.0112, -.0915, .004], -.25, [.03, .021, .0175], [.0146, .0139, .0131, .0107]),
  finger([.0115, -.0875, .002], .25, [.0275, .0195, .017], [.014, .0134, .0126, .0103]),
  finger([.0325, -.077, -.003], .75, [.021, .0155, .0145], [.0125, .0118, .011, .0093]),
]
const joints = ({ lengths: [a, b] }: Bone) => [0, a, a + b]

function capsule(p: V, a: V, b: V, from: number, to: number) {
  const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]
  const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * x + (p[1] - a[1]) * y + (p[2] - a[2]) * z) / (x * x + y * y + z * z)))
  return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t, p[2] - a[2] - z * t) - from - (to - from) * t
}
const melt = (a: number, b: number, k: number) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k / 4 }

function toFinger(p: V, { base, along, lengths, radii }: Bone) {
  const from: P3 = [p[0] - base[0], p[1] - base[1], p[2] - base[2]]
  const whole = lengths[0] + lengths[1] + lengths[2]
  const t = Math.min(whole, Math.max(0, dot(from, along)))
  let i = 0, left = t
  while (i < 2 && left > lengths[i]) left -= lengths[i++]
  const r = radii[i] + (radii[i + 1] - radii[i]) * smooth(0, 1, left / lengths[i])
  return Math.hypot(from[0] - along[0] * t, from[1] - along[1] * t, from[2] - along[2] * t) - r
}

/** Four bones fanned from the wrist, with a pad under the thumb and one along the little finger. */
function toPalm(p: V) {
  let d = capsule(p, [0, .002, 0], [0, -.012, 0], .0268, .025)
  for (const [i, x] of [-.013, -.0045, .005, .0135].entries()) {
    const { base, radii } = bones[i + 1]
    d = melt(d, capsule(p, [x, -.022, .001], base, .0195, radii[0] + .0022), .02)
  }
  d = melt(d, capsule(p, [-.013, -.03, -.0095], [-.031, -.055, -.0125], .0185, .0135), .016)
  return melt(d, capsule(p, [.017, -.034, -.008], [.0285, -.063, -.0085], .0165, .0125), .016)
}

function toHand(p: V) {
  const palm = toPalm(p)
  let d = palm
  for (const [i, bone] of bones.entries()) d = Math.min(d, melt(palm, toFinger(p, bone), i ? .011 : .02))
  return d
}

interface Model { points: Float32Array; normals: Float32Array; faces: Uint32Array; owners: Uint8Array; weights: Float32Array; blush: Float32Array; crease: Float32Array }
const influences = 5
const boneCount = 1 + bones.length * 3
let model: Model | undefined

/** Samples the shape on a grid and stretches a net over it. Runs once, every hand is a copy. */
function sculptHand(): Model {
  const step = .0056
  const low: P3 = [-.115, -.182, -.052]
  const [nx, ny, nz] = [38, 41, 18]
  const values = new Float32Array(nx * ny * nz)
  const at = (x: number, y: number, z: number) => (z * ny + y) * nx + x
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++)
    values[at(x, y, z)] = toHand([low[0] + x * step, low[1] + y * step, low[2] + z * step])
  const cells = new Int32Array(values.length).fill(-1)
  const points: number[] = []
  const faces: number[] = []
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let hits = 0
    const sum = [0, 0, 0]
    for (let axis = 0; axis < 3; axis++) for (let k = 0; k < 4; k++) {
      const a = [0, 0, 0]
      a[(axis + 1) % 3] = k & 1
      a[(axis + 2) % 3] = k >> 1
      const b = [...a]
      b[axis] = 1
      const from = values[at(x + a[0], y + a[1], z + a[2])]
      const to = values[at(x + b[0], y + b[1], z + b[2])]
      if (from < 0 === to < 0) continue
      const t = from / (from - to)
      for (let i = 0; i < 3; i++) sum[i] += a[i] + (b[i] - a[i]) * t
      hits++
    }
    if (!hits) continue
    cells[at(x, y, z)] = points.length / 3
    points.push(low[0] + (x + sum[0] / hits) * step, low[1] + (y + sum[1] / hits) * step, low[2] + (z + sum[2] / hits) * step)
  }
  const strides = [1, nx, nx * ny]
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) for (let axis = 0; axis < 3; axis++) {
    const here = at(x, y, z)
    const inside = values[here] < 0
    if (inside === values[here + strides[axis]] < 0) continue
    const u = strides[(axis + 1) % 3], v = strides[(axis + 2) % 3]
    const [a, b, c, d] = [cells[here - u - v], cells[here - v], cells[here], cells[here - u]]
    if (inside) faces.push(a, b, c, a, c, d)
    else faces.push(a, c, b, a, d, c)
  }

  const count = points.length / 3
  const normals = new Float32Array(points.length)
  const owners = new Uint8Array(count * influences)
  const weights = new Float32Array(count * influences)
  const blush = new Float32Array(count)
  const crease = new Float32Array(count)
  const load = new Float32Array(boneCount)
  for (let i = 0; i < count; i++) {
    const p: P3 = [points[i * 3], points[i * 3 + 1], points[i * 3 + 2]]
    const e = .001
    const slope = unit([0, 1, 2].map(axis => {
      const ahead: P3 = [...p], behind: P3 = [...p]
      ahead[axis] += e
      behind[axis] -= e
      return toHand(ahead) - toHand(behind)
    }) as P3)
    const off = toHand(p)
    for (let axis = 0; axis < 3; axis++) {
      points[i * 3 + axis] = p[axis] -= slope[axis] * off
      normals[i * 3 + axis] = slope[axis]
    }
    const near = [toPalm(p), ...bones.map(bone => toFinger(p, bone))].map(d => Math.exp(-Math.max(0, d) / .0035))
    const total = near.reduce((sum, value) => sum + value)
    load.fill(0)
    load[0] = near[0] / total
    bones.forEach((bone, f) => {
      const share = near[f + 1] / total
      const reach = dot([p[0] - bone.base[0], p[1] - bone.base[1], p[2] - bone.base[2]], bone.along)
      const bends = joints(bone).map((joint, k) => { const soft = k ? .0085 : f ? .012 : .026; return smooth(joint - soft, joint + soft, reach) })
      load[0] += share * (1 - bends[0])
      bends.forEach((bend, k) => { load[1 + f * 3 + k] += share * (bend - (bends[k + 1] ?? 0)) })
      const whole = bone.lengths[0] + bone.lengths[1] + bone.lengths[2]
      const knuckle = Math.exp(-((reach / .011) ** 2)) * Math.max(0, slope[2])
      blush[i] = Math.max(blush[i], share * smooth(whole * .55, whole + .006, reach), f ? share * .5 * knuckle : 0)
      // Sides that face another finger stay in its shadow.
      const facing = dot(slope, bone.hinge)
      if (f) crease[i] += share * smooth(.45, 1, f === 1 ? facing : f === 4 ? -facing : Math.abs(facing)) * smooth(-.006, .012, reach)
    })
    const strongest = [...load.keys()].sort((a, b) => load[b] - load[a]).slice(0, influences)
    const kept = strongest.reduce((sum, bone) => sum + load[bone], 0)
    strongest.forEach((bone, k) => {
      owners[i * influences + k] = bone
      weights[i * influences + k] = load[bone] / kept
    })
  }
  return { points: new Float32Array(points), normals, faces: new Uint32Array(faces), owners, weights, blush, crease }
}

/** Rotation matrix by rows, around a unit axis. */
function around([x, y, z]: V, angle: number) {
  const c = Math.cos(angle), s = Math.sin(angle), t = 1 - c
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]
}
const chain = (a: number[], b: number[]) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => {
  const row = i - i % 3, column = i % 3
  return a[row] * b[column] + a[row + 1] * b[column + 3] + a[row + 2] * b[column + 6]
})
const apply = (m: number[], [x, y, z]: V): P3 => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]

export interface Hand {
  geometry: BufferGeometry
  /** Moves the fingers toward a shape. The little finger starts last, like a real hand. */
  reach: (shape: HandShape, dt?: number, speed?: number) => void
}

/** `side` is 1 for the left hand and -1 for the right one. */
export function createHand(side: number, skin: string): Hand {
  const { points, normals, faces, owners, weights, blush, crease } = model ??= sculptHand()
  const position = new Float32Array(points.length)
  const normal = new Float32Array(points.length)
  const color = new Float32Array(points.length / 3 * 4)
  const base = new Color(skin)
  const warm = base.clone().multiply(new Color('#ffb9ae'))
  const shadow = base.clone().multiply(new Color('#e08f88'))
  const mixed = new Color()
  blush.forEach((amount, i) => {
    mixed.lerpColors(base, warm, amount * .62).lerp(shadow, crease[i] * .55)
    color.set([mixed.r, mixed.g, mixed.b, surface.skin], i * 4)
  })
  const geometry = new BufferGeometry()
  const facing = new BufferAttribute(normal, 3)
  geometry.setAttribute('position', new BufferAttribute(position, 3))
  geometry.setAttribute('normal', facing)
  geometry.setAttribute('hull', facing)
  geometry.setAttribute('color', new BufferAttribute(color, 4))
  const index = faces.slice()
  if (side < 0) for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]]
  geometry.setIndex(new BufferAttribute(index, 1))

  const pose = handShapes.relax.map(finger => [...finger]) as HandShape
  const moves = new Float32Array(boneCount * 12)
  moves.set([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0])
  const place = (slot: number, turn: number[], from: V, to: V) => {
    const shifted = apply(turn, from)
    moves.set([...turn, to[0] - shifted[0], to[1] - shifted[1], to[2] - shifted[2]], slot * 12)
  }
  function bend() {
    bones.forEach((bone, f) => {
      const [knuckle, middle, tip, lean] = pose[f]
      let turn = chain(around([0, 0, 1], f ? lean - bone.rest : -lean), around(bone.swing, knuckle))
      let from = bone.base, to = bone.base
      place(1 + f * 3, turn, from, to)
      for (const [k, angle] of [middle, tip].entries()) {
        const step = bone.along.map(value => value * bone.lengths[k]) as P3
        const moved = apply(turn, step)
        from = [from[0] + step[0], from[1] + step[1], from[2] + step[2]]
        to = [to[0] + moved[0], to[1] + moved[1], to[2] + moved[2]]
        turn = chain(turn, around(bone.hinge, angle))
        place(2 + f * 3 + k, turn, from, to)
      }
    })
    for (let i = 0, v = 0; v < points.length; i++, v += 3) {
      const x = points[v], y = points[v + 1], z = points[v + 2]
      const a = normals[v], b = normals[v + 1], c = normals[v + 2]
      let px = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0
      for (let k = i * influences; k < (i + 1) * influences; k++) {
        const w = weights[k]
        if (w < .004) break
        const m = owners[k] * 12
        px += w * (moves[m] * x + moves[m + 1] * y + moves[m + 2] * z + moves[m + 9])
        py += w * (moves[m + 3] * x + moves[m + 4] * y + moves[m + 5] * z + moves[m + 10])
        pz += w * (moves[m + 6] * x + moves[m + 7] * y + moves[m + 8] * z + moves[m + 11])
        qx += w * (moves[m] * a + moves[m + 1] * b + moves[m + 2] * c)
        qy += w * (moves[m + 3] * a + moves[m + 4] * b + moves[m + 5] * c)
        qz += w * (moves[m + 6] * a + moves[m + 7] * b + moves[m + 8] * c)
      }
      const n = Math.hypot(qx, qy, qz) || 1
      position[v] = px * side; position[v + 1] = py; position[v + 2] = pz
      normal[v] = qx / n * side; normal[v + 1] = qy / n; normal[v + 2] = qz / n
    }
    geometry.attributes.position.needsUpdate = facing.needsUpdate = true
  }
  bend()
  let moved = 0
  return {
    geometry,
    reach(shape, dt = 0, speed = 12) {
      let most = 0
      pose.forEach((finger, f) => {
        const k = dt > 0 ? 1 - Math.exp(-speed * (1.15 - .11 * f) * dt) : 1
        for (let j = 0; j < 4; j++) {
          const change = (shape[f][j] - finger[j]) * k
          finger[j] += change
          most = Math.max(most, Math.abs(change))
        }
      })
      // Small steps add up, so a fast screen moves as smoothly as a slow one.
      moved += most
      if (moved < .0015) return
      moved = 0
      bend()
    },
  }
}
