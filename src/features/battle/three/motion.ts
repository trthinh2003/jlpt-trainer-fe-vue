import { Vector3 } from 'three'
import type { Attack } from '../logic/avatars'
import { jointNames, type Joint, type Puppet } from './doll'
import type { P3 } from './sculpt'

export type Pose = Partial<Record<Joint, P3>> & { lift?: number; forward?: number; squash?: number; spin?: number; lean?: number }

const tau = Math.PI * 2
export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
/** Rises to 1 at `peak`, then falls back to 0 at `end`. */
export const pulse = (x: number, peak: number, end: number) => x < peak ? smooth(0, peak, x) : 1 - smooth(peak, end, x)

export type Stance = 'calm' | 'wave' | 'shy' | 'proud' | 'ready' | 'paw' | 'lazy' | 'open'

/** Resting left arm, plus body language where the default does not fit. */
const stances: Record<Stance, (t: number) => Pose> = {
  calm: () => ({ armL: [-.12, 0, .3], foreL: [-.75, 0, -.35] }),
  wave: t => ({ armL: [-.35, 0, 1.95], foreL: [-.35, 0, .75 + .32 * Math.sin(t * 5) * smooth(-.2, .4, Math.sin(t * .8))], head: [0, -.06, -.1] }),
  shy: () => ({ armL: [-.75, 0, .12], foreL: [-1.95, 0, -.35], head: [.06, .1, .13], legL: [.02, .12, .02], legR: [-.06, .16, .06], shinR: [.18, 0, 0] }),
  proud: () => ({ armL: [.42, 0, .92], foreL: [-.35, 0, -1.75], torso: [-.05, .1, -.09], head: [-.06, -.06, .08] }),
  ready: () => ({ armL: [-.55, 0, .16], foreL: [-1.15, 0, -.5], torso: [.05, .16, -.04], head: [.02, -.12, .05], legL: [-.16, .1, .05], shinL: [.2, 0, 0], legR: [.16, -.16, -.12], shinR: [.12, 0, 0] }),
  paw: t => ({ armL: [-1.25, 0, .5], foreL: [-1.75 + .12 * Math.sin(t * 3), 0, -.1], head: [.02, .04, -.14] }),
  lazy: () => ({ armL: [-.3, 0, .1], foreL: [-.12, 0, 0], torso: [.16, 0, -.05], head: [-.12, .06, .12] }),
  open: () => ({ armL: [-.1, 0, .62], foreL: [-.3, 0, .35], head: [.02, .02, .1] }),
}

/** Weight rests on one leg, the other knee stays loose, and breathing never quite repeats. */
export function idle(t: number, stance: Stance = 'calm'): Pose {
  const breath = Math.sin(t * 2.1)
  const drift = Math.sin(t * .75) + .4 * Math.sin(t * 1.31 + 1)
  const pose: Pose = {
    lift: 0, squash: .008 * breath, hips: [0, .05, .055],
    torso: [.02, -.05, -.075], head: [.02, .02, .06],
    armR: [-.22, 0, -.42], foreR: [-.8, 0, -.1], weapon: [.8, -.2, 1.3],
    legL: [.03, .06, -.035], legR: [-.17, -.14, -.12], shinR: [.27, 0, 0], tail: [.05 * Math.sin(t * 2.1), .24 * Math.sin(t * 1.6), 0],
    ...stances[stance](t),
  }
  const add = (joint: Joint, x: number, y: number, z: number) => {
    const [a, b, c] = pose[joint] ?? [0, 0, 0]
    pose[joint] = [a + x, b + y, c + z]
  }
  add('hips', 0, .02 * drift, .012 * drift)
  add('legL', 0, 0, -.012 * drift)
  add('legR', 0, 0, -.012 * drift)
  add('torso', .018 * breath, .03 * drift, -.018 * drift)
  add('head', .022 * Math.sin(t * 1.3), .07 * Math.sin(t * .62), .03 * drift)
  add('armL', -.02 * breath, 0, .035 * breath)
  add('armR', -.02 * breath, 0, -.03 * breath)
  // An occasional ear twitch.
  const twitch = pulse(t % 5.3, .06, .2) * (t % 5.3 < .2 ? 1 : 0)
  add('earL', -.1 * twitch, 0, -.32 * twitch)
  add('earR', -.05 * twitch, 0, .1 * twitch)
  return pose
}

/** `p` runs from 0 to 1. Contact happens at 0.36 for every attack. */
export function attack(kind: Attack, p: number, tilt: number): Pose {
  const wind = smooth(0, .16, p) * (1 - smooth(.2, .34, p))
  const hit = smooth(.2, .36, p) * (1 - smooth(.6, 1, p))
  const lean = tilt * Math.PI / 180 * hit
  const flow: Pose = {
    mane: [-.35 * hit + .1 * wind, 0, 0], tailL: [-.7 * hit, 0, .35 * hit], tailR: [-.7 * hit, 0, -.35 * hit],
    cape: [.9 * hit, 0, 0], skirt: [-.18 * hit, .3 * wind, 0], tail: [-.4 * hit, 0, 0], earL: [-.35 * hit, 0, 0], earR: [-.35 * hit, 0, 0], lean,
  }
  if (kind === 'classic') return {
    ...flow, lift: .2 * Math.sin(Math.PI * smooth(.1, .5, p)), squash: -.06 * wind + .05 * hit,
    torso: [-.12 * wind + .28 * hit, .75 * wind - .55 * hit, 0], head: [.05 * wind - .16 * hit, -.4 * wind + .3 * hit, 0],
    armR: [-2.6 * wind - 1.35 * hit, 0, -.45 * wind + .35 * hit], foreR: [-.9 * wind - .1 * hit, 0, 0], weapon: [1.05 * hit, 0, 0],
    armL: [.7 * hit - .3 * wind, 0, .5 + .5 * hit], foreL: [-.6, 0, 0], legL: [-.85 * hit - .3 * wind, 0, 0], shinL: [.5 * hit + .5 * wind, 0, 0], legR: [.6 * hit, 0, 0], shinR: [.45 * hit + .3 * wind, 0, 0],
  }
  if (kind === 'palm') return {
    ...flow, squash: -.09 * wind, torso: [-.1 * wind + .24 * hit, 0, 0], head: [-.12 * hit, 0, 0],
    armL: [-.4 * wind - 1.5 * hit, 0, .2 * wind - .22 * hit], armR: [-.4 * wind - 1.5 * hit, 0, -.2 * wind + .22 * hit],
    foreL: [-1.9 * wind, 0, 0], foreR: [-1.9 * wind, 0, 0], legL: [-.6 * hit - .25 * wind, 0, .05], shinL: [.4 * hit + .5 * wind, 0, 0], legR: [.4 * hit - .25 * wind, 0, 0], shinR: [.2 * hit + .5 * wind, 0, 0],
  }
  if (kind === 'bubble') return {
    ...flow, torso: [.06 * hit, -.25, 0], head: [0, .2, .12], squash: .03 * Math.sin(p * tau * 4) * hit,
    armR: [-1.5 - .12 * Math.sin(p * tau * 5) * hit, 0, .1], foreR: [-.1, 0, 0], weapon: [1.5, 0, 0], armL: [-1.25, 0, -.45], foreL: [-.5, 0, 0], legL: [-.25 * hit, 0, .05], shinL: [.2 * hit, 0, 0], legR: [.2 * hit, 0, 0], shinR: [.3 * hit, 0, 0],
  }
  if (kind === 'sound') return {
    ...flow, lift: .05 * Math.abs(Math.sin(p * tau * 1.5)), torso: [.12 * hit - .08 * wind, .2 * Math.sin(p * tau), 0], head: [-.18 * hit, 0, .16 * Math.sin(p * tau * 1.5)],
    armR: [-1.0, 0, .35], foreR: [-1.7, 0, 0], armL: [-1.4 * hit, 0, .9 * hit + .3], foreL: [-.2, 0, 0], legL: [-.4 * hit, 0, 0], shinL: [.45 * hit, 0, 0], legR: [.1, 0, -.05],
  }
  return {
    ...flow, lift: .1 * hit, torso: [-.16 * wind + .12 * hit, .35 * wind - .2 * hit, 0], head: [-.12 * hit, .1, 0],
    armR: [-2.9 * wind - 1.55 * hit, 0, -.2], foreR: [-.35 * wind, 0, 0], weapon: [1.15 * hit, 0, 0], armL: [.35 * hit, 0, .6 + .5 * hit], foreL: [-.4, 0, 0], legL: [-.45 * hit, 0, 0], shinL: [.3 * hit, 0, 0], legR: [.35 * hit, 0, 0], shinR: [.4 * hit, 0, 0],
  }
}

/** Each attack throws the target around in its own way. */
export function hurt(kind: Attack | 'magic', p: number): Pose {
  const k = pulse(p, .22, 1)
  const wobble = Math.sin(p * tau * 3) * k
  const base: Pose = {
    head: [-.32 * k, .1 * wobble, .16 * wobble], armL: [-.5 * k, 0, .3 + 1.2 * k], armR: [-.5 * k, 0, -.3 - 1.2 * k], foreL: [-.4, 0, 0], foreR: [-.4, 0, 0],
    earL: [-.7 * k, 0, 0], earR: [-.7 * k, 0, 0], tailL: [.4 * k, 0, .5 * k], tailR: [.4 * k, 0, -.5 * k], mane: [.3 * k, 0, 0], skirt: [.15 * k, 0, 0], legL: [-.45 * k, 0, .05 * k], shinL: [.6 * k, 0, 0], legR: [.05 * k, 0, -.08 * k], shinR: [.4 * k, 0, 0],
  }
  if (kind === 'palm') return { ...base, torso: [-.35 * k, 0, 0], forward: -.42 * k }
  if (kind === 'bubble') return { ...base, lift: .42 * k, torso: [-.05, .5 * wobble, .15 * wobble], forward: -.08 * k }
  if (kind === 'sound') return { ...base, torso: [-.1 * k, 0, .22 * wobble], forward: -.1 * k, squash: .1 * wobble }
  if (kind === 'staff') return { ...base, torso: [-.28 * k, 0, 0], forward: -.18 * k, squash: -.14 * pulse(p, .12, .5) }
  return { ...base, torso: [-.3 * k, .35 * k, 0], forward: -.24 * k, lift: .1 * k }
}

export function cheer(t: number): Pose {
  const hop = Math.abs(Math.sin(t * 5))
  return {
    lift: .26 * hop, squash: -.07 * (1 - smooth(0, .3, hop)), spin: tau * smooth(.05, .75, t), torso: [-.06, 0, .08 * Math.sin(t * 5)], head: [-.1, 0, .14 * Math.sin(t * 5)],
    armL: [-.25, 0, 2.5 + .25 * Math.sin(t * 10)], armR: [-.25, 0, -2.5 + .25 * Math.sin(t * 10)], foreL: [-.2, 0, .2], foreR: [-.2, 0, -.2], weapon: [1.6, 0, -1.1],
    legL: [-.5 * hop, 0, .08], shinL: [1.05 * hop, 0, 0], legR: [.12 * hop, 0, -.08], shinR: [.75 * hop, 0, 0], skirt: [-.12 * hop, 0, 0], tailL: [0, 0, .4 * hop], tailR: [0, 0, -.4 * hop], mane: [.12 * hop, 0, 0],
    earL: [-.2 * hop, 0, 0], earR: [-.2 * hop, 0, 0], tail: [0, .5 * Math.sin(t * 9), 0], cape: [.6 * hop, 0, 0],
  }
}

/** Sits down on the floor, dizzy but unhurt. */
export function sit(t: number): Pose {
  const k = smooth(0, .4, t)
  return {
    lift: -.6 * k, torso: [.14 * k, 0, .05 * Math.sin(t * 2)], head: [.12 * k, .12 * Math.sin(t * 1.6), .14 * Math.sin(t * 2.2)],
    legL: [-1.5 * k, .1 * k, .26 * k], shinL: [.3 * k, 0, 0], legR: [-1.62 * k, -.1 * k, -.24 * k], shinR: [.62 * k, 0, 0], armL: [.35 * k, 0, .5], armR: [.35 * k, 0, -.5], foreL: [-.2, 0, 0], foreR: [-.3, 0, 0], weapon: [1.2 * k, -.9 * k, 0],
    skirt: [-.2 * k, 0, 0], earL: [.5 * k, 0, .3 * k], earR: [.5 * k, 0, -.3 * k], tail: [.3 * k, 0, 0], tailL: [0, 0, -.08], tailR: [0, 0, .08],
  }
}

export function bow(t: number): Pose {
  const k = pulse(t % 2.6, .5, 1.7)
  return { ...idle(t), hips: [0, 0, 0], legL: [0, 0, 0], legR: [0, 0, 0], shinR: [0, 0, 0], torso: [.55 * k, 0, 0], head: [.25 * k, 0, 0], armL: [-.2 * k, 0, .18], armR: [-.2 * k, 0, -.18] }
}

const axes = ['x', 'y', 'z'] as const
const springy = new Set<Joint>(['mane', 'cape', 'skirt', 'tail', 'earL', 'earR', 'tailL', 'tailR'])

interface Follow { speed: Map<Joint, Vector3>; at: Vector3; velocity: Vector3; bend: Vector3; head: Vector3 }
const follows = new WeakMap<Puppet, Follow>()
const here = new Vector3()
const turned = new Vector3()

/** Moves joints toward the pose. A high `speed` snaps, a low one blends. Hair, ears and cloth lag and swing past. */
export function settle(puppet: Puppet, pose: Pose, dt: number, speed: number) {
  const { root, joints, ink } = puppet
  let follow = follows.get(puppet)
  if (!follow) follows.set(puppet, follow = { speed: new Map(), at: new Vector3(), velocity: new Vector3(), bend: new Vector3(), head: new Vector3() })
  const still = dt <= 0
  const k = still ? 1 : 1 - Math.exp(-speed * dt)
  const lean = (joint: Joint) => joints[joint].rotation
  turned.set(lean('torso').x + lean('head').x, lean('torso').y + lean('head').y, lean('torso').z + lean('head').z)

  for (const name of jointNames) {
    const target = pose[name] ?? [0, 0, 0]
    const { rotation } = joints[name]
    let swing = follow.speed.get(name)
    if (!swing) follow.speed.set(name, swing = new Vector3())
    axes.forEach((axis, i) => {
      if (still || !springy.has(name)) {
        rotation[axis] += (target[i] - rotation[axis]) * k
        swing[axis] = 0
      } else {
        swing[axis] += ((target[i] - rotation[axis]) * 130 - swing[axis] * 11) * dt
        rotation[axis] += swing[axis] * dt
      }
    })
  }

  // Loose ends trail behind the body: opposite to its speed, and to the way the head turns.
  root.getWorldPosition(here)
  if (still || !follow.at.lengthSq()) {
    follow.velocity.set(0, 0, 0)
    follow.bend.set(0, 0, 0)
  } else {
    const { velocity, bend, head, at } = follow
    const angle = -root.rotation.y
    const vx = (here.x - at.x) / dt
    const vz = (here.z - at.z) / dt
    const goal = [
      -.2 * (vx * Math.cos(angle) + vz * Math.sin(angle)) - .12 * (turned.z - head.z) / dt,
      Math.min(0, .16 * -(here.y - at.y) / dt) + .1 * Math.max(0, -(here.y - at.y) / dt),
      -.2 * (vz * Math.cos(angle) - vx * Math.sin(angle)) + .1 * (turned.x - head.x) / dt,
    ]
    axes.forEach((axis, i) => {
      velocity[axis] += ((clamp(goal[i], -.55, .55) - bend[axis]) * 70 - velocity[axis] * 8) * dt
      bend[axis] += velocity[axis] * dt
    })
    ink.breeze.value += dt
  }
  follow.at.copy(here)
  follow.head.copy(turned)
  ink.bend.value.copy(follow.bend)

  const squash = 1 + (pose.squash ?? 0)
  root.scale.y += (squash - root.scale.y) * k
  root.scale.x = root.scale.z = 1 / Math.sqrt(root.scale.y)
}
