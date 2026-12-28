import type { P3 } from '../../engine/sculpt'
import { cheer, idle, type Pose } from '../doll/poses'
import type { Yokai } from './index'

type Arms = Pick<Pose, 'armL' | 'armR' | 'foreL' | 'foreR'>
const mirror = ([x, y, z]: P3): P3 => [x, -y, -z]
const both = (arm: P3, fore: P3): Arms => ({ armL: arm, armR: mirror(arm), foreL: fore, foreR: mirror(fore) })

const loose = both([-.05, -.1, .34], [-.3, 0, -.1])
const clasped = both([-.42, 0, .16], [-1, 0, -.62])

/** A hand goes up for a moment, then rests. It stays beside the cheek, clear of the hair. */
const now = (t: number, raised: Arms): Arms => t % 6.5 < 2.6 ? { ...loose, ...raised } : loose

/** How each guest stands at the counter. Guests stand with their left side toward the viewer. */
const waits: Record<Yokai, (t: number) => Pose> = {
  kappa: t => ({ ...idle(t, 'wave'), ...now(t, { armL: [-.2, -.6, 1.22], foreL: [-.3, 0, 1.02 + .2 * Math.sin(t * 7)] }) }),
  kitsune: t => ({ ...idle(t, 'proud'), armR: [.12, .2, -.3], foreR: [-.35, 0, .1] }),
  // Pats a hungry belly.
  tanuki: t => {
    const pat = .12 * Math.sin(t * 5)
    return { ...idle(t, 'shy'), ...both([-.38, 0, .34], [-1, 0, -.95]), foreL: [-1 + pat, 0, -.95], foreR: [-1 - pat, 0, .95] }
  },
  // Beckons like a lucky cat.
  nekomata: t => ({ ...idle(t, 'paw'), ...now(t, { armL: [-.3, -.6, 1.2], foreL: [-.35 - .3 * Math.max(0, Math.sin(t * 6)), 0, .92] }) }),
  yukionna: t => ({ ...idle(t, 'dream'), ...clasped }),
  karakasa: t => ({ ...idle(t, 'wave'), ...both([.1, -.2, 1 + .08 * Math.sin(t * 3)], [-.25, 0, .35]) }),
  oni: t => ({ ...idle(t, 'proud'), ...both([.35, 0, .95], [-.35, 0, -1.7]) }),
  zashiki: t => ({ ...idle(t, 'dream'), ...both([.35, 0, .3], [-.25, 0, -.55]) }),
}

export const wait = (name: Yokai, t: number) => waits[name](t)

/** Points at the dishes while talking. */
export function order(name: Yokai, t: number): Pose {
  return {
    ...waits[name](t), ...loose,
    head: [.05 + .05 * Math.sin(t * 11), .04 * Math.sin(t * 3), .06 * Math.sin(t * 4)],
    armR: [-.7 + .1 * Math.sin(t * 5), .2, -.45], foreR: [-1.25 + .18 * Math.sin(t * 6), 0, -.6],
  }
}

export function sulk(name: Yokai, t: number, k: number): Pose {
  return { ...waits[name](t), ...loose, head: [.06 * k, .34 * Math.sin(t * 9) * k, 0] }
}

/** The fox and the snow woman bow. Everyone else jumps for joy. */
export function thank(name: Yokai, t: number): Pose {
  if (name !== 'kitsune' && name !== 'yukionna') return { ...cheer(t), spin: 0 }
  const k = Math.sin(Math.PI * Math.min(1, Math.max(0, t / 1.7))) ** 2
  return { ...waits[name](t), ...clasped, torso: [.34 * k, 0, 0], head: [.16 * k, 0, .05] }
}
