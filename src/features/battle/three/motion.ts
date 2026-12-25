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

export function idle(t: number): Pose {
  const breath = Math.sin(t * 2.4)
  return {
    lift: .012 * breath, squash: .012 * breath,
    torso: [.03 + .015 * breath, .04 * Math.sin(t * 1.2), 0],
    head: [.02 * Math.sin(t * 1.7), .05 * Math.sin(t * .8), .05 * Math.sin(t * 1.2)],
    armL: [.05, 0, .28 + .05 * breath], armR: [-.35, 0, -.3 - .04 * breath], foreL: [-.35, 0, 0], foreR: [-.7, 0, 0], weapon: [.3, -.6, 0],
    skirt: [0, 0, .03 * Math.sin(t * 1.9)],
    mane: [.02 * Math.sin(t * 1.6), 0, .02 * Math.sin(t * 1.3)],
    tailL: [.04 * Math.sin(t * 1.8), 0, .06 + .06 * Math.sin(t * 1.5)], tailR: [.04 * Math.sin(t * 1.8 + 1), 0, -.06 + .06 * Math.sin(t * 1.5)],
    earL: [0, 0, -.04 * Math.sin(t * 2.1)], earR: [0, 0, .04 * Math.sin(t * 2.1 + .6)],
    tail: [.05 * Math.sin(t * 2.1), .22 * Math.sin(t * 1.6), 0], cape: [.08 + .05 * Math.sin(t * 1.7), 0, 0],
  }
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
    armL: [.7 * hit - .3 * wind, 0, .5 + .5 * hit], foreL: [-.6, 0, 0], legL: [-.65 * hit, 0, 0], legR: [.7 * hit, 0, 0],
  }
  if (kind === 'palm') return {
    ...flow, squash: -.09 * wind, torso: [-.1 * wind + .24 * hit, 0, 0], head: [-.12 * hit, 0, 0],
    armL: [-.4 * wind - 1.5 * hit, 0, .2 * wind - .22 * hit], armR: [-.4 * wind - 1.5 * hit, 0, -.2 * wind + .22 * hit],
    foreL: [-1.9 * wind, 0, 0], foreR: [-1.9 * wind, 0, 0], legL: [-.45 * hit, 0, .05], legR: [.4 * hit, 0, 0],
  }
  if (kind === 'bubble') return {
    ...flow, torso: [.06 * hit, -.25, 0], head: [0, .2, .12], squash: .03 * Math.sin(p * tau * 4) * hit,
    armR: [-1.5 - .12 * Math.sin(p * tau * 5) * hit, 0, .1], foreR: [-.1, 0, 0], weapon: [1.5, 0, 0], armL: [-1.25, 0, -.45], foreL: [-.5, 0, 0], legL: [-.25 * hit, 0, .05], legR: [.2 * hit, 0, 0],
  }
  if (kind === 'sound') return {
    ...flow, lift: .05 * Math.abs(Math.sin(p * tau * 1.5)), torso: [.12 * hit - .08 * wind, .2 * Math.sin(p * tau), 0], head: [-.18 * hit, 0, .16 * Math.sin(p * tau * 1.5)],
    armR: [-1.0, 0, .35], foreR: [-1.7, 0, 0], armL: [-1.4 * hit, 0, .9 * hit + .3], foreL: [-.2, 0, 0], legL: [-.3 * hit, 0, 0], legR: [.1, 0, -.05],
  }
  return {
    ...flow, lift: .1 * hit, torso: [-.16 * wind + .12 * hit, .35 * wind - .2 * hit, 0], head: [-.12 * hit, .1, 0],
    armR: [-2.9 * wind - 1.55 * hit, 0, -.2], foreR: [-.35 * wind, 0, 0], weapon: [1.15 * hit, 0, 0], armL: [.35 * hit, 0, .6 + .5 * hit], foreL: [-.4, 0, 0], legL: [-.35 * hit, 0, 0], legR: [.35 * hit, 0, 0],
  }
}

/** Each attack throws the target around in its own way. */
export function hurt(kind: Attack | 'magic', p: number): Pose {
  const k = pulse(p, .22, 1)
  const wobble = Math.sin(p * tau * 3) * k
  const base: Pose = {
    head: [-.32 * k, .1 * wobble, .16 * wobble], armL: [-.5 * k, 0, .3 + 1.2 * k], armR: [-.5 * k, 0, -.3 - 1.2 * k], foreL: [-.4, 0, 0], foreR: [-.4, 0, 0],
    earL: [-.7 * k, 0, 0], earR: [-.7 * k, 0, 0], tailL: [.4 * k, 0, .5 * k], tailR: [.4 * k, 0, -.5 * k], mane: [.3 * k, 0, 0], skirt: [.15 * k, 0, 0], legL: [-.35 * k, 0, 0], legR: [.2 * k, 0, 0],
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
    legL: [-.35 * hop, 0, .06], legR: [.35 * hop, 0, -.06], skirt: [-.12 * hop, 0, 0], tailL: [0, 0, .4 * hop], tailR: [0, 0, -.4 * hop], mane: [.12 * hop, 0, 0],
    earL: [-.2 * hop, 0, 0], earR: [-.2 * hop, 0, 0], tail: [0, .5 * Math.sin(t * 9), 0], cape: [.6 * hop, 0, 0],
  }
}

/** Sits down on the floor, dizzy but unhurt. */
export function sit(t: number): Pose {
  const k = smooth(0, .4, t)
  return {
    lift: -.46 * k, torso: [.14 * k, 0, .05 * Math.sin(t * 2)], head: [.12 * k, .12 * Math.sin(t * 1.6), .14 * Math.sin(t * 2.2)],
    legL: [-1.5 * k, 0, .24 * k], legR: [-1.5 * k, 0, -.24 * k], armL: [.35 * k, 0, .5], armR: [.35 * k, 0, -.5], foreL: [-.2, 0, 0], foreR: [-.3, 0, 0], weapon: [1.2 * k, -.9 * k, 0],
    skirt: [-.2 * k, 0, 0], earL: [.5 * k, 0, .3 * k], earR: [.5 * k, 0, -.3 * k], tail: [.3 * k, 0, 0], tailL: [0, 0, -.08], tailR: [0, 0, .08],
  }
}

export function bow(t: number): Pose {
  const k = pulse(t % 2.6, .5, 1.7)
  return { ...idle(t), torso: [.55 * k, 0, 0], head: [.25 * k, 0, 0], armL: [-.2 * k, 0, .18], armR: [-.2 * k, 0, -.18] }
}

const axes = ['x', 'y', 'z'] as const

/** Moves joints toward the pose. A high `speed` snaps, a low one blends. */
export function settle(puppet: Puppet, pose: Pose, dt: number, speed: number) {
  const k = dt < 0 ? 1 : 1 - Math.exp(-speed * dt)
  for (const name of jointNames) {
    const target = pose[name] ?? [0, 0, 0]
    const { rotation } = puppet.joints[name]
    const soft = name === 'mane' || name.startsWith('tail') || name === 'cape' || name.startsWith('ear') || name === 'skirt' ? k * .55 : k
    axes.forEach((axis, i) => { rotation[axis] += (target[i] - rotation[axis]) * (dt < 0 ? 1 : soft) })
  }
  const squash = 1 + (pose.squash ?? 0)
  const { root } = puppet
  root.scale.y += (squash - root.scale.y) * k
  root.scale.x = root.scale.z = 1 / Math.sqrt(root.scale.y)
}
