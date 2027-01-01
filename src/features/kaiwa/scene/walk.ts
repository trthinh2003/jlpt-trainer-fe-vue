import { Quaternion, Vector3 } from 'three'
import type { Puppet } from '@/features/characters/doll/doll'
import { idle, settle, type Pose, type Stance } from '@/features/characters/doll/poses'
import type { P3 } from '@/shared/engine/sculpt'

const tau = Math.PI * 2, lean = .045

/** A closed curve through [phase, value] points, smooth in speed as well. */
function loop(keys: [number, number][]) {
  const n = keys.length
  const at = (i: number): [number, number] => { const k = Math.floor(i / n); const [p, v] = keys[i - k * n]; return [p + k, v] }
  // The piece before the first point comes first. Worked out once, because every step of every walker asks here.
  const pieces = Array.from({ length: n + 1 }, (_, k) => {
    const [[p0, v0], [p1, v1], [p2, v2], [p3, v3]] = [at(k - 2), at(k - 1), at(k), at(k + 1)], w = p2 - p1
    return { from: p1, w, v1, v2, m1: (v2 - v0) / (p2 - p0) * w, m2: (v3 - v1) / (p3 - p1) * w }
  })
  return (phase: number) => {
    const p = phase - Math.floor(phase)
    let k = n
    while (k > 0 && pieces[k].from > p) k--
    const { from, w, v1, v2, m1, m2 } = pieces[k], t = (p - from) / w
    return (2 * t ** 3 - 3 * t ** 2 + 1) * v1 + (t ** 3 - 2 * t ** 2 + t) * m1 + (-2 * t ** 3 + 3 * t ** 2) * v2 + (t ** 3 - t ** 2) * m2
  }
}
// The heel lands at phase 0. From .6 to 1 the leg swings forward.
const hip = loop([[0, .47], [.12, .4], [.3, .08], [.48, -.27], [.6, -.2], [.72, .24], [.86, .53]])
const knee = loop([[0, .06], [.12, .24], [.3, .1], [.44, .08], [.56, .46], [.69, .92], [.82, .58], [.94, .1]])

export interface Gait { stride?: number; swing?: number; splay?: number; narrow?: boolean }

export function walk(phase: number, { stride = 1, swing = 1, splay = .17 }: Gait = {}): Pose {
  const left = phase, right = phase + .5
  const turn = Math.cos(tau * (left - .03)) * stride
  const arm = (p: number, side: 1 | -1): { upper: P3; fore: P3 } => {
    // The elbow follows the shoulder a little later, so the arm swings like a pendulum.
    const s = Math.cos(tau * (p - .52)), late = Math.cos(tau * (p - .6))
    return {
      upper: [(-.4 * s + .05) * swing, -side * .1 * s * swing, side * (splay + .035 * Math.abs(s))],
      fore: [-(.3 + .24 * swing * (late + 1) / 2), 0, -side * (.1 + .07 * Math.max(0, late))],
    }
  }
  const l = arm(left, 1), r = arm(right, -1)
  const sway = Math.sin(tau * (left + .02))
  return {
    hips: [lean * .4, -.1 * turn, .035 * sway], torso: [lean, .2 * turn, -.05 * sway], head: [-lean * .8 + .018 * Math.cos(tau * 2 * left), -.1 * turn, .022 * sway],
    legL: [-hip(left) * stride, .03, -.035 * sway - .012], legR: [-hip(right) * stride, -.03, -.035 * sway + .012],
    shinL: [knee(left) * (.35 + .65 * stride), 0, 0], shinR: [knee(right) * (.35 + .65 * stride), 0, 0],
    armL: l.upper, armR: r.upper, foreL: l.fore, foreR: r.fore,
    skirt: [-.03, .05 * turn, 0], tail: [0, .16 * sway, 0], eyes: [0, 0],
  }
}

const runHip = loop([[0, .62], [.1, .4], [.24, -.12], [.37, -.62], [.5, -.3], [.66, .52], [.82, .98], [.93, .84]])
const runKnee = loop([[0, .3], [.11, .5], [.24, .36], [.37, .2], [.5, 1.02], [.63, 1.6], [.79, 1.12], [.92, .4]])
/** Both feet leave the ground twice per cycle. */
const bounce = (phase: number) => .085 * Math.max(0, Math.cos(tau * 2 * (phase - .435))) ** 2

export function run(phase: number): Pose {
  const left = phase, right = phase + .5
  const turn = Math.cos(tau * (left - .02)), sway = Math.sin(tau * (left + .02))
  const arm = (p: number, side: 1 | -1): { upper: P3; fore: P3 } => {
    const s = Math.cos(tau * (p - .5)), late = Math.cos(tau * (p - .57))
    return { upper: [-.72 * s + .26, -side * .22 * s, side * (.24 + .05 * s)], fore: [-1.34 - .24 * late, 0, -side * .3] }
  }
  const l = arm(left, 1), r = arm(right, -1)
  return {
    hips: [.07, -.16 * turn, .03 * sway], torso: [.15, .3 * turn, -.05 * sway], head: [-.16 + .025 * Math.cos(tau * 2 * left), -.14 * turn, .025 * sway],
    legL: [-runHip(left), .02, -.02], legR: [-runHip(right), -.02, .02],
    shinL: [runKnee(left), 0, 0], shinR: [runKnee(right), 0, 0],
    armL: l.upper, armR: r.upper, foreL: l.fore, foreR: r.fore,
    skirt: [-.1, .08 * turn, 0], tail: [.2, .2 * sway, 0], eyes: [0, 0],
  }
}

/** Ground covered by two steps. The phase follows the distance, so feet never slide. */
const cycleLength = (speed: number, stride = 1) => 1.16 * stride + .42 * Math.max(0, speed - 2.3)

const bending = ['hips', 'torso', 'head', 'legL', 'legR', 'shinL', 'shinR', 'armL', 'armR', 'foreL', 'foreR', 'skirt', 'tail'] as const
const flat: P3 = [0, 0, 0]
const mix = (a: P3 = flat, b: P3 = flat, k: number): P3 => [a[0] * (1 - k) + b[0] * k, a[1] * (1 - k) + b[1] * k, a[2] * (1 - k) + b[2] * k]
function blend(a: Pose, b: Pose, k: number): Pose {
  if (k <= 0) return a
  if (k >= 1) return b
  const mixed: Pose = { ...(k < .5 ? a : b) }
  for (const joint of bending) if (a[joint] || b[joint]) mixed[joint] = mix(a[joint], b[joint], k)
  return mixed
}

const held = new Quaternion(), upright = new Quaternion()
/** A bag hangs straight down and only sways a little, whatever the wrist does. */
function dangle(doll: Puppet, sway = 0) {
  const { weapon, handR } = doll.joints
  handR.updateWorldMatrix(true, false)
  handR.getWorldQuaternion(held).invert()
  doll.root.getWorldQuaternion(upright).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), sway))
  weapon.quaternion.copy(held.multiply(upright))
}

const sole = [new Vector3(0, -.386, -.085), new Vector3(0, -.386, .17)]
const spot = new Vector3()
/** Lifts the whole body until the lower foot just touches the ground. */
function plant(doll: Puppet, above: number) {
  doll.root.position.y = 0
  doll.root.updateMatrixWorld(true)
  let low = Infinity
  for (const side of ['shinL', 'shinR'] as const) for (const point of sole) low = Math.min(low, doll.joints[side].localToWorld(spot.copy(point)).y)
  doll.root.position.y = above - low
}

const together: Pose = { hips: [0, 0, 0], legL: [0, .06, -.02], legR: [0, -.06, .02], shinL: [0, 0, 0], shinR: [0, 0, 0] }
/** Somebody in the street: remembers the distance covered and blends between standing, walking and running. */
export function createBody(doll: Puppet, stance: Stance, gait: Gait = {}, carries = false) {
  let phase = Math.random(), going = 0, hurry = 0
  return {
    doll,
    /** Two per cycle, one for each foot. */
    get steps() { return Math.floor(phase * 2) },
    step(t: number, dt: number, speed: number, rest?: Pose, extra?: Partial<Pose>) {
      phase += speed * Math.max(0, dt) / cycleLength(speed, gait.stride)
      const ease = (from: number, want: number, rate: number) => dt <= 0 ? want : from + (want - from) * (1 - Math.exp(-rate * dt))
      going = ease(going, speed > .05 ? 1 : 0, 9)
      if (going < .004) going = 0
      hurry = ease(hurry, Math.min(1, Math.max(0, (speed - 2.5) / .7)), 8)
      if (hurry < .004) hurry = 0
      const still = { ...(rest ?? idle(t, stance)), ...(gait.narrow ? together : {}) }
      const moving = hurry ? blend(walk(phase, gait), run(phase), hurry) : walk(phase, gait)
      const pose: Pose = { ...blend(still, moving, going), ...extra }
      if (carries) pose.fingersR = 'grip'
      settle(doll, pose, dt, 11 + 17 * going + 12 * hurry)
      if (carries) dangle(doll, .22 * going * Math.cos(Math.PI * 2 * (phase - .12)))
      plant(doll, bounce(phase) * hurry * going)
      return pose
    },
  }
}
