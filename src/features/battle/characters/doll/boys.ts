import { Color, Vector3 } from 'three'
import { fabrics, type Look } from '../avatars'
import type { Design } from './designs'
import type { Joint } from './doll'
import { onHead } from './head'
import { buildHand, drape, flower, gold, hairPaint } from './parts'
import {
  ball, fade, heart, leaf, lock, mirror, plate, Sculpt, star, surface, turned, type P3, type Paint,
} from '../../engine/sculpt'

type Fringe = [number, number, number, number, number, number][]
/** Same columns as the other fringes: azimuth at the crown, middle and tip, tip height, width, float. */
export const boyFringes: Record<'jagged' | 'messy' | 'banded' | 'parted', Fringe> = {
  jagged: [
    [-.34, -1.0, -1.26, -.16, .12, .03], [-.24, -.7, -.92, .05, .13, .06], [-.13, -.4, -.56, -.03, .125, .03], [-.02, -.12, -.24, .09, .11, .07],
    [.08, .14, .1, -.07, .115, .03], [.16, .4, .46, .07, .12, .065], [.26, .7, .84, -.01, .13, .03], [.36, 1.0, 1.26, -.16, .12, .05],
  ],
  messy: [
    [-.3, -1.02, -1.28, -.32, .11, .02], [-.24, -.8, -1.06, -.12, .115, .03], [-.17, -.55, -.78, .03, .12, 0], [-.1, -.32, -.52, -.04, .11, .036],
    [-.03, -.1, -.24, -.12, .1, .012], [.04, .1, .02, -.02, .09, .04], [.1, .3, .3, -.08, .105, .008], [.17, .52, .62, .05, .115, .036],
    [.24, .78, .98, -.1, .118, .01], [.31, 1.02, 1.28, -.32, .11, .03],
  ],
  banded: [
    [-.86, -1.06, -1.16, -.04, .07, .05], [-1.0, -1.2, -1.4, -.2, .085, .03], [.86, 1.06, 1.16, -.04, .07, .05], [1.0, 1.2, 1.4, -.2, .085, .03],
  ],
  parted: [
    [.34, -.16, -.62, .06, .115, .03], [.33, -.44, -.96, -.06, .125, .012], [.32, -.76, -1.26, -.26, .115, .03],
    [.4, .62, .92, .04, .11, .03], [.42, .9, 1.26, -.24, .115, .01], [.36, .2, .02, -.1, .05, .06],
  ],
}

/** Layered locks that fall over the back of the head: azimuth, height, length, upward lean, width. */
const layers: [number, number, number, number, number][] = [
  [3.14, .06, .3, -.75, .17], [2.4, .06, .3, -.7, .17], [-2.4, .06, .3, -.7, .17], [1.75, .06, .26, -.7, .14], [-1.75, .06, .26, -.7, .14],
  [2.8, .26, .3, -.1, .18], [-2.7, .26, .3, -.1, .18], [2.0, .28, .26, .0, .16], [-2.0, .28, .28, .0, .16], [1.35, .3, .2, .1, .13], [-1.4, .3, .22, .1, .13],
  [2.4, .45, .24, .6, .16], [-1.8, .45, .26, .7, .15], [.7, .48, .18, .9, .11], [-.3, .49, .2, 1.1, .1],
]
/** Spikes fanned out like a paper crown, one row per depth: angle from straight up, length, width. */
type Fan = { depth: number; back: number; spikes: [number, number, number][] }
const fans: Record<'blaze' | 'gale', Fan[]> = {
  blaze: [
    { depth: .1, back: -.1, spikes: [[-1.2, .3, .13], [-.8, .36, .15], [-.4, .4, .15], [.02, .42, .15], [.42, .36, .15], [.82, .32, .14], [1.2, .26, .13]] },
    { depth: -.14, back: -.35, spikes: [[-1.85, .34, .15], [-1.42, .42, .17], [-1.0, .5, .18], [-.6, .52, .18], [-.2, .54, .18], [.22, .52, .18], [.62, .48, .18], [1.02, .44, .17], [1.42, .38, .16], [1.85, .3, .15]] },
    { depth: -.36, back: -.75, spikes: [[-2.0, .36, .17], [-1.5, .42, .18], [-1.0, .46, .19], [-.5, .48, .19], [0, .5, .19], [.5, .48, .19], [1.0, .44, .19], [1.5, .4, .18], [2.0, .34, .17]] },
  ],
  gale: [
    { depth: .06, back: -.1, spikes: [[-1.3, .28, .12], [-.98, .32, .125], [-.66, .36, .13], [-.34, .38, .13], [-.02, .4, .13], [.3, .38, .13], [.62, .35, .13], [.95, .32, .125], [1.28, .27, .12]] },
    { depth: -.16, back: -.35, spikes: [[-1.95, .3, .14], [-1.55, .36, .15], [-1.16, .42, .155], [-.8, .44, .155], [-.44, .46, .155], [-.1, .47, .155], [.24, .46, .155], [.6, .44, .155], [.96, .42, .155], [1.34, .38, .15], [1.7, .34, .14], [2.05, .28, .14]] },
    { depth: -.36, back: -.75, spikes: [[-2.1, .32, .16], [-1.6, .36, .17], [-1.1, .4, .17], [-.62, .42, .17], [-.15, .43, .17], [.32, .43, .17], [.8, .4, .17], [1.3, .37, .17], [1.8, .34, .16], [2.2, .3, .16]] },
  ],
}

function spikePaint(hair: Design['hair'], from: P3, to: P3): Paint {
  const [root, middle, tip] = hair.map(tone => new Color(tone))
  const axis = new Vector3(...to).sub(new Vector3(...from))
  const start = new Vector3(...from)
  const length = axis.lengthSq()
  const along = new Vector3()
  return (point, color) => {
    const t = Math.min(1, Math.max(0, along.copy(point).sub(start).dot(axis) / length))
    if (t < .5) color.lerpColors(root, middle, t * 2)
    else color.lerpColors(middle, tip, (t - .5) * 1.5)
  }
}

export function buildBoyHair(design: Design, head: Sculpt, mane: Sculpt) {
  const { hair } = design
  const style = design.style as 'blaze' | 'tousled' | 'gale' | 'slick'
  const glossy = surface.hair
  if (style !== 'slick') for (const [azimuth, y, length, rise, width] of layers) {
    if (style !== 'tousled' && y > .4) continue
    const root = onHead(azimuth, y, .07)
    const out = onHead(azimuth, y, 1.07).map((value, i) => value - root[i])
    out[1] += rise
    const size = Math.hypot(...out)
    const at = (t: number, lift: number): P3 => [root[0] + out[0] / size * t, root[1] + out[1] / size * t + lift, root[2] + out[2] / size * t]
    const path = [onHead(azimuth * .9, Math.min(.515, y + .26), .05), onHead(azimuth, y + .08, .085), at(length * .45, 0), at(length, -.04)]
    head.add(lock(path, [width * .6, width, width * .74, .004], { flat: .5, combed: true, steps: 16, around: [0, y - .5, 0] }),
      hairPaint(hair, y + .24, Math.min(y - .3, path[3][1]) - .1), {}, glossy)
  }
  if (style === 'blaze' || style === 'gale') for (const { depth, back, spikes } of fans[style]) {
    const radius = .53 * Math.sqrt(1 - (depth / .56) ** 2)
    for (const [angle, length, width] of spikes) {
      // Flames lean upward, a storm of spikes points straight out.
      const lean = angle * (style === 'blaze' ? .72 : .92)
      const at = (r: number, t: number, bend = 0): P3 => [
        Math.sin(angle) * r + Math.sin(lean + bend) * t, Math.cos(angle) * r + Math.cos(lean + bend) * t, depth + back * t]
      const curl = Math.sign(angle || 1) * (style === 'blaze' ? -.12 : .05)
      const path = [at(radius * .62, 0), at(radius * .98, 0), at(radius, length * .5), at(radius, length, curl)]
      head.add(lock(path, [width * .8, width, width * .62, .003], { flat: .55, combed: true, steps: 14, around: [0, 0, -6] }),
        // The gradient runs along each spike, so every tip glows.
        spikePaint(hair, path[1], path[3]), {}, glossy)
    }
  }
  // Hair pushed up by the headband, in uneven tufts: azimuth, height, sideways sweep, width.
  if (style === 'gale') for (const [a, rise, sweep, width] of [
    [-1.12, .1, -.2, .1], [-.8, .22, -.17, .11], [-.5, .12, -.06, .1], [-.24, .3, -.1, .115], [.06, .17, .05, .1], [.34, .3, .1, .115], [.62, .13, .1, .1], [.9, .22, .18, .11], [1.16, .1, .2, .1],
  ]) {
    const [x, y, z] = onHead(a * .9, .44, .14)
    const tip: P3 = [x + sweep, y + rise, z - .02]
    head.add(lock([onHead(a, .24, .05), onHead(a, .35, .11), [x, y, z], tip], [width * .8, width, width * .74, .003], { flat: .5, combed: true, steps: 14 }),
      spikePaint(hair, onHead(a, .3, .1), tip), {}, glossy)
  }
  for (const side of [-1, 1]) {
    // Sideburns in front of the ears.
    const end = style === 'slick' ? -.36 : style === 'gale' ? -.12 : -.22
    head.add(lock(mirror([onHead(1.06, .36, .08), onHead(1.26, .1, .09), [.585, end * .45, .16], [.565, end, .2]], side), [.06, .1, .075, .004],
      { flat: .46, combed: true, steps: 14, around: 'axis' }), hairPaint(hair, .4, -.6), {}, glossy)
  }
  const nape = style === 'slick' ? -.46 : -.36
  for (let i = 0; i < 7; i++) {
    const azimuth = 1.78 + i * .454
    const [x, , z] = onHead(azimuth, 0, .06)
    const flick = style === 'slick' ? .88 : 1.12 + .1 * (i % 2)
    mane.add(lock([onHead(azimuth, .32, .05), onHead(azimuth, -.02, .08), [x * .96, -.28, z * .98], [x * flick, nape - .08 * (i % 2), z * flick]],
      [.09, .15, .12, .005], { flat: .42, combed: true, steps: 14, around: 'axis' }), hairPaint(hair, .3, style === 'slick' ? -1.1 : -.6), {}, glossy)
  }
  if (style === 'slick') {
    // Low ponytail that falls over one shoulder.
    mane.add(lock([[.02, -.34, -.5], [.12, -.5, -.6], [.34, -.72, -.46], [.46, -.98, -.2], [.42, -1.2, .02]], [.07, .1, .12, .085, .004],
      { flat: .6, combed: true, steps: 20, around: 'axis' }), hairPaint(hair, -.3, -1.2), {}, glossy)
    mane.add(ball(.085, .05, .085, 2.4, 14), design.accent, { at: [.07, -.41, -.56], turn: [0, 0, .5] })
  }
}

export function buildBoyHeadwear(design: Design, head: Sculpt, mane: Sculpt) {
  if (design.headwear === 'horns') for (const side of [-1, 1]) {
    const root = onHead(side * .72, .4, .06)
    head.add(lock([root, [root[0] + side * .13, root[1] + .13, root[2] + .03], [root[0] + side * .2, root[1] + .32, root[2] - .03], [root[0] + side * .12, root[1] + .5, root[2] - .06]],
      [.1, .085, .052, .004], { flat: 1, steps: 16, sides: 14, around: [0, 0, 6] }), fade('#fff0c9', '#8a3a34', root[1] + .32, root[1] + .1), {}, surface.gem)
  }
  if (design.headwear === 'headband') {
    const ring = (y: number, lift: number): P3[] => Array.from({ length: 25 }, (_, i) => {
      const a = Math.PI * 2 * i / 24
      return onHead(a, y + .035 * Math.cos(a), lift)
    })
    head.add(lock(ring(.2, .105), [.07, .07], { flat: .22, steps: 48, sides: 8, around: [0, .2, 0] }), '#2f3566')
    const at = onHead(0, .235, .135)
    head.add(ball(.17, .07, .026, 5, 24), '#dfe7f5', { at, turn: [-.22, 0, 0] }, surface.gem)
    head.add(plate(star(.05, 4, .36), .016, .004), '#5a6690', { at: [at[0], at[1], at[2] + .026], turn: [-.22, 0, .4] })
    for (const x of [-.13, .13]) head.add(ball(.012, .012, .01, 2, 8), '#8d99bd', { at: [x, at[1], at[2] + .016] })
    for (const side of [-1, 1]) mane.add(lock([[side * .03, .16, -.64], [side * .1, .02, -.74], [side * .08, -.2, -.72], [side * .2, -.42, -.8]], [.04, .055, .06, .05], { flat: .2, around: [0, 0, 0] }), '#2f3566', {}, surface.cloth)
    mane.add(ball(.05, .05, .04, 2.4, 12), '#2f3566', { at: [0, .16, -.65] })
  }
  if (design.headwear === 'fedora') {
    const turn: P3 = [-.13, 0, .17]
    const at: P3 = [.03, .4, -.04]
    const felt = '#2c2333'
    head.add(turned([[.36, .07], [.56, .045], [.7, .02], [.78, .045], [.79, .02], [.7, -.012], [.52, .0], [.34, .0]], { smooth: 26, segments: 40, depth: 1.02 }), felt, { at, turn })
    head.add(turned([[0, .34], [.12, .345], [.27, .4], [.37, .37], [.44, .2], [.475, .0], [.4, -.02]], { smooth: 26, segments: 32, depth: 1.08 }), fade('#4a3b57', felt, .82, .6), { at, turn })
    head.add(turned([[.462, .13], [.478, .12], [.492, .03], [.484, .015]], { segments: 36, depth: 1.08 }), design.accent, { at, turn })
    flower(head, [-.37, .56, .33], [-.1, -.75, .2], .1, '#ff5673')
    head.add(plate(leaf(.13), .02), '#4f8f5a', { at: [-.45, .55, .25], turn: [0, -.8, 1.3] })
  }
}

export function buildDragonTail(design: Design, tail: Sculpt) {
  const path: P3[] = [[0, 0, 0], [.06, -.2, -.24], [.26, -.34, -.42], [.52, -.2, -.5], [.66, .06, -.46]]
  tail.add(lock(path, [.1, .1, .085, .06, .03], { flat: 1, steps: 22, sides: 14, around: [0, 1, 0] }), fade(design.hair[1], design.hair[0], 0, -.34))
  for (const [x, y, z, size] of [[.07, -.1, -.24, .075], [.24, -.23, -.44, .07], [.45, -.15, -.55, .06]])
    tail.add(turned([[0, size * 1.5], [size * .5, 0], [0, -.01]], { segments: 8, depth: .5 }), design.accent, { at: [x, y, z], turn: [-.5, .4, -.3] }, surface.gem)
  for (const [turn, size, paint] of [[0, .17, '#ff6a2c'], [.5, .13, '#ffb52e'], [-.5, .12, '#ffd95e']] as const)
    tail.add(plate(leaf(size), .05, .02), paint, { at: [.65, .04, -.46 + turn * .06], turn: [0, .4, turn - .15] })
}

/** Trim along both front edges of an open sheet. */
function edges(sculpt: Sculpt, profile: [number, number][], spread: number, width: number, paint: Paint, finish: number = surface.matte) {
  for (const side of [-1, 1]) sculpt.add(lock(profile.map(([r, y]): P3 => {
    const a = side * Math.PI * spread
    return [Math.sin(a) * (r - .008), y, -Math.cos(a) * (r - .008)]
  }), [width, width], { flat: .55, steps: 16, sides: 8 }), paint, {}, finish)
}

function buildLegs(design: Design, parts: Record<Joint, Sculpt>, trousers: string, baggy: boolean) {
  const boy = design.boy!
  parts.hips.add(ball(baggy ? .185 : .168, .115, baggy ? .145 : .132, 2.5), trousers, { at: [0, -.05, 0] })
  for (const side of ['L', 'R'] as const) {
    const s = side === 'L' ? 1 : -1
    const leg = parts[`leg${side}`]
    const shin = parts[`shin${side}`]
    const wide = baggy ? .022 : 0
    leg.add(turned([[0, .06], [.094 + wide, .03], [.097 + wide, -.1], [.09 + wide * 1.2, -.25], [.082 + wide * 1.2, -.34], [0, -.4]], { smooth: 14, segments: 18, square: 2.4 }), trousers)
    shin.add(turned([[0, .07], [.08 + wide * 1.2, .01], [.082 + wide * 1.5, -.1], [.076 + wide * 1.4, -.19], [.062, -.235], [0, -.25]], { smooth: 14, segments: 18, square: 2.4 }), trousers)
    if (boy.outfit === 'ninja') {
      // Wrapped shins and open-toed sandals.
      for (let i = 0; i < 4; i++) shin.add(turned([[.062, .022], [.074, .012], [.074, -.016], [.062, -.024]], { segments: 16, square: 2.4 }), '#fff3e2', { at: [0, -.17 - i * .034, 0], turn: [0, 0, i % 2 ? .13 : -.13] })
      shin.add(ball(.074, .05, .1, 2.5, 18), boy.boots, { at: [0, -.325, .02] })
      shin.add(ball(.058, .03, .05, 2.6, 14), design.skin ?? '#ffe4d3', { at: [0, -.338, .11] }, surface.skin)
      shin.add(ball(.08, .018, .128, 2.8, 20), boy.boots, { at: [0, -.367, .04] })
    } else {
      const tall = boy.outfit === 'suit' ? .27 : .19
      shin.add(turned([[.07, -tall + .02], [.086, -tall], [.08, -tall - .06], [.074, -.31], [.082, -.355], [0, -.375]], { segments: 18, square: 2.5 }), boy.boots, {}, surface.gem)
      shin.add(ball(.078, .058, .128, 2.6, 20), boy.boots, { at: [0, -.325, .044] }, surface.gem)
      shin.add(ball(.086, .018, .136, 2.8, 20), boy.outfit === 'suit' ? design.accent : '#120f1a', { at: [0, -.368, .044] })
      if (boy.outfit !== 'suit') {
        shin.add(turned([[.08, .016], [.093, .01], [.093, -.014], [.08, -.02]], { segments: 18, square: 2.5 }), design.accent, { at: [0, -tall - .035, 0] })
        shin.add(ball(.022, .02, .012, 4, 8), gold, { at: [s * .02, -tall - .035, .092] }, surface.gem)
      }
    }
  }
}

function buildArms(look: Look, parts: Record<Joint, Sculpt>, sleeve: Paint | null, cuff: string, skin: string) {
  for (const side of ['L', 'R'] as const) {
    const s = side === 'L' ? 1 : -1
    const arm = parts[`arm${side}`]
    const fore = parts[`fore${side}`]
    arm.add(turned([[0, .04], [.054, .02], [.057, -.08], [.048, -.19], [0, -.225]], { smooth: 12, segments: 14, square: 2.4 }), skin, {}, surface.skin)
    fore.add(turned([[0, .03], [.047, .015], [.047, -.08], [.037, -.18], [0, -.2]], { smooth: 12, segments: 14, square: 2.4 }), skin, {}, surface.skin)
    if (sleeve) {
      arm.add(turned([[0, .062], [.064, .046], [.078, -.02], [.072, -.19], [.045, -.215]], { smooth: 12, segments: 16, square: 2.4 }), sleeve)
      fore.add(turned([[.045, .05], [.067, .03], [.07, -.1], [.073, -.155], [.05, -.15]], { segments: 16, square: 2.4 }), sleeve)
      fore.add(turned([[.07, -.118], [.08, -.124], [.081, -.16], [.066, -.166]], { segments: 16, square: 2.4 }), cuff)
    } else {
      // Bare arms with wrapped wrists.
      for (let i = 0; i < 4; i++) fore.add(turned([[.044, .02], [.056, .012], [.055, -.016], [.042, -.022]], { segments: 14, square: 2.4 }), cuff, { at: [0, -.05 - i * .031, 0], turn: [0, 0, i % 2 ? .14 : -.14] })
    }
    buildHand(fore, s, side === 'R' && look.attack !== 'palm', skin)
  }
}

/** Trousers, a jacket that matches the chosen cut, and whatever this character carries on his back. */
export function buildBoyBody(design: Design, look: Look, parts: Record<Joint, Sculpt>) {
  const [dark, bright] = fabrics[look.fabric].slice(1)
  const skin = design.skin ?? '#ffe4d3'
  const { outfit, trousers } = design.boy!
  const { torso, skirt, cape } = parts
  const wears = look.cut === 'lace' ? 'suit' : look.cut === 'sailor' ? 'uniform' : outfit
  const ink = '#26212f'

  torso.add(turned([[.062, .47], [.066, .38]], { segments: 14 }), skin, {}, surface.skin)
  const chest = (paint: Paint) => torso.add(turned([[.056, .388], [.15, .368], [.205, .325], [.207, .25], [.176, .1], [.176, .0], [.17, -.06], [0, -.08]], { smooth: 22, square: 2.6, depth: .72 }), paint)
  const belt = (paint: string, buckle: string = gold) => {
    torso.add(turned([[.172, .03], [.187, .02], [.187, -.022], [.172, -.032]], { square: 2.7, depth: .77 }), paint)
    torso.add(ball(.036, .028, .014, 5, 12), buckle, { at: [0, 0, .148] }, surface.gem)
  }
  const jacket: [number, number][] = [[.115, .405], [.2, .37], [.232, .31], [.215, .12], [.216, .0], [.236, -.1]]
  const hem = (y: number, r: number) => {
    if (look.cut === 'original' || look.print === 'plain') return
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (.3 + 1.4 * i / 7)
      const shape = look.print === 'stars' ? plate(star(.036), .012, .004) : look.print === 'hearts' ? plate(heart(.024), .012, .004) : turned([[0, .01], [.022, .008], [.024, 0]], { segments: 12 }).rotateX(Math.PI / 2)
      torso.add(shape, '#fffbe8', { at: [Math.sin(a) * r, y, Math.cos(a) * r], turn: [0, a, 0] })
    }
  }

  if (wears === 'vest') {
    chest(ink)
    torso.add(drape(jacket, .82, .024, true), fade(bright, dark, .36, .0))
    edges(torso, jacket, .82, .016, design.accent)
    torso.add(drape([[.232, -.075], [.245, -.105]], .822, .012, true), design.accent, { scale: [1.01, 1, 1.01] })
    // Flame mark on the chest and a sash with loose ends.
    torso.add(plate(leaf(.085), .016, .005), design.accent, { at: [.075, .15, .142], turn: [0, .2, -.2] })
    torso.add(turned([[.176, .035], [.196, .02], [.197, -.035], [.178, -.05]], { square: 2.6, depth: .78 }), '#ffb23c')
    skirt.add(lock([[.13, -.05, .13], [.17, -.18, .17], [.15, -.34, .19]], [.04, .055, .06], { flat: .22, around: [0, -.2, -1] }), '#ffb23c', {}, surface.cloth)
      .add(lock([[.11, -.05, .14], [.1, -.15, .18], [.05, -.27, .19]], [.035, .05, .05], { flat: .22, around: [0, -.2, -1] }), '#ff9a2c', {}, surface.cloth)
    buildArms(look, parts, null, '#fff1de', skin)
  } else if (wears === 'coat') {
    chest(ink)
    const tails: [number, number][] = [[.205, .05], [.23, -.08], [.29, -.28], [.35, -.5]]
    const cloth = fade(bright, dark, .4, .1)
    torso.add(drape(jacket, .83, .026, true), cloth)
    skirt.add(drape(tails, .83, .024, true), dark, {}, surface.cloth)
    skirt.add(drape([[.342, -.455], [.362, -.51]], .832, .012, true), design.accent, { scale: [1.01, 1, 1.01] }, surface.cloth)
    edges(torso, jacket, .83, .013, design.accent)
    edges(skirt, tails, .83, .013, design.accent, surface.cloth)
    // Tall collar, crossed straps and shoulder guards.
    torso.add(drape([[.13, .47], [.15, .46], [.13, .375]], .78, .02, true), dark)
    edges(torso, [[.146, .465], [.134, .38]], .78, .01, design.accent)
    for (const side of [-1, 1]) torso.add(lock(mirror([[.13, .33, .11], [0, .2, .152], [-.13, .06, .125]], side), [.02, .02, .02], { flat: .4, around: [0, .2, 0] }), '#8f96b8')
    torso.add(plate(star(.036, 4, .5), .02, .006), '#dfe6fb', { at: [0, .2, .162] }, surface.gem)
    belt('#3d3f5c', '#dfe6fb')
    for (const side of [-1, 1]) torso.add(ball(.085, .034, .09, 2.6, 16), '#454a70', { at: [side * .205, .356, 0], turn: [0, 0, side * -.35] }, surface.gem)
    // The second blade stays on his back.
    cape.add(lock([[.24, .16, -.17], [0, -.2, -.2], [-.25, -.58, -.23]], [.036, .038, .03], { flat: .55, around: [0, -.2, 5] }), '#3b3f63')
      .add(ball(.055, .02, .04, 3, 12), '#dfe6fb', { at: [.255, .185, -.17], turn: [0, 0, -.57] }, surface.gem)
      .add(lock([[.26, .19, -.17], [.35, .33, -.16]], [.02, .02], { flat: 1 }), '#8fb7ea')
      .add(ball(.03), '#dfe6fb', { at: [.36, .345, -.16] }, surface.gem)
    buildArms(look, parts, cloth, design.accent, skin)
  } else if (wears === 'ninja') {
    chest(fade(bright, dark, .5, .2))
    torso.add(drape([[.112, .41], [.2, .375], [.236, .32], [.228, .24]], 1, .02), design.accent)
    torso.add(turned([[.075, .465], [.12, .455], [.135, .4], [.11, .37]], { segments: 22, depth: .86 }), dark)
    torso.add(lock([[0, .4, .118], [0, .25, .158], [0, .03, .136]], [.011, .011, .011], { flat: .8 }), '#ffe0a8')
    torso.add(turned([[.176, -.03], [.2, -.05], [.21, -.12], [.19, -.125]], { square: 2.6, depth: .76 }), design.accent)
    belt('#23244a', '#dfe7f5')
    // Pouch, thigh holster and a scroll across the back.
    torso.add(ball(.05, .055, .04, 4, 12), '#8d6a4a', { at: [-.15, -.04, -.11], turn: [0, .7, 0] })
    parts.legR.add(turned([[.096, .02], [.108, .01], [.108, -.012], [.096, -.02]], { segments: 18, square: 2.4 }), '#fff3e2', { at: [0, -.13, 0] })
      .add(ball(.028, .055, .045, 4, 12), '#23244a', { at: [-.108, -.15, .01] })
    cape.add(turned([[0, .26], [.075, .255], [.075, -.255], [0, -.26]], { segments: 18 }), '#fff1d2', { at: [0, -.1, -.13], turn: [0, 0, 1.15] })
      .add(turned([[.078, .035], [.088, .03], [.088, -.03], [.078, -.035]], { segments: 18 }), design.accent, { at: [0, -.1, -.13], turn: [0, 0, 1.15] })
    for (const y of [.235, -.235]) cape.add(turned([[0, .03], [.09, .028], [.09, -.028], [0, -.03]], { segments: 18 }), '#c2423a', { at: [Math.sin(1.15) * -y, -.1 + Math.cos(1.15) * y, -.13], turn: [0, 0, 1.15] })
    buildArms(look, parts, null, '#fff3e2', skin)
    for (const side of ['L', 'R'] as const) parts[`arm${side}`].add(turned([[0, .064], [.07, .046], [.084, -.02], [.09, -.115], [.06, -.11]], { smooth: 12, segments: 16, square: 2.4 }), fade(bright, dark, .06, -.06))
      .add(turned([[.082, -.09], [.095, -.096], [.095, -.122], [.08, -.126]], { segments: 16, square: 2.4 }), design.accent)
  } else if (wears === 'suit') {
    const own = look.cut === 'original'
    const blazer: [number, number][] = [[.115, .405], [.2, .37], [.232, .31], [.21, .12], [.222, .0], [.262, -.16]]
    const cloth = own ? fade('#fffdfb', '#e9dcea', .3, -.16) : fade(bright, dark, .4, .0)
    chest(own ? design.accent : dark)
    torso.add(lock([[0, .37, .1], [0, .3, .145], [0, .2, .152]], [.075, .06, .012], { flat: .2, around: [0, .3, 0] }), own ? ink : '#fffaf2')
    torso.add(lock([[0, .36, .128], [0, .33, .158], [0, .22, .168], [0, .155, .158]], [.022, .018, .032, .006], { flat: .4, around: [0, .3, 0] }), own ? '#fffaf2' : design.accent)
    for (const y of [.12, .065]) torso.add(ball(.011, .011, .008, 2, 8), gold, { at: [0, y, .15] }, surface.gem)
    torso.add(drape(blazer, .86, .024, true), cloth)
    for (const side of [-1, 1]) torso.add(lock(mirror([[.055, .41, .07], [.115, .33, .15], [.1, .22, .175], [.075, .12, .165]], side), [.03, .05, .04, .006], { flat: .28, around: [0, .25, 0] }), own ? '#ffffff' : bright)
    flower(torso, [.145, .27, .178], [0, .3, 0], .036, design.accent)
    belt(own ? ink : dark)
    hem(-.12, .262)
    buildArms(look, parts, cloth, own ? design.accent : '#fffaf2', skin)
    if (own) {
      // A coat resting on the shoulders shows its red lining when it swings.
      const mantle: [number, number][] = [[.14, .075], [.285, .02], [.32, -.2], [.4, -.52], [.47, -.8]]
      cape.add(drape(mantle, .6, .018, true), fade('#41364d', ink, .1, -.6), {}, surface.cloth)
      cape.add(drape(mantle.map(([r, y]): [number, number] => [r - .02, y + .004]), .592, .008, true), design.accent, {}, surface.cloth)
      edges(cape, mantle, .6, .014, design.accent, surface.cloth)
      torso.add(drape([[.15, .455], [.19, .44], [.17, .37]], .74, .022, true), ink)
      torso.add(lock([[-.19, .325, .1], [0, .285, .19], [.19, .325, .1]], [.007, .007], { flat: 1, steps: 16, sides: 6 }), gold, {}, surface.gem)
    }
  } else {
    // School uniform: closed, high collar, gold buttons.
    const cloth = fade(bright, dark, .42, .16)
    chest(cloth)
    torso.add(turned([[.172, .04], [.2, -.02], [.214, -.13], [.196, -.14], [.17, -.02]], { square: 2.5, depth: .76 }), dark)
    torso.add(turned([[.074, .46], [.112, .455], [.124, .385], [.1, .375]], { segments: 22, depth: .88 }), dark)
    torso.add(turned([[.112, .462], [.12, .455], [.112, .446]], { segments: 22, depth: .88 }), '#fffaf2')
    for (const y of [.31, .22, .13, .04, -.05]) torso.add(ball(.017, .017, .012, 2, 10), gold, { at: [0, y, y > .28 ? .147 : y < 0 ? .158 : .152] }, surface.gem)
    torso.add(plate(star(.03), .012, .004), gold, { at: [.085, .43, .075], turn: [0, .8, 0] }, surface.gem)
    hem(-.095, .208)
    buildArms(look, parts, cloth, gold, skin)
  }

  if (look.cut === 'cape') {
    cape.add(drape([[.15, .06], [.285, .0], [.35, -.3], [.46, -.72]], .56, .022), fade(dark, bright, -.1, -.75), {}, surface.cloth)
    cape.add(drape([[.45, -.66], [.472, -.73]], .565, .006), design.accent, { scale: [1.012, 1, 1.012] }, surface.cloth)
    torso.add(turned([[.13, .425], [.215, .385], [.18, .335]], { segments: 22, depth: .86 }), design.accent)
  }
  if (design.scarf && wears === outfit) {
    torso.add(turned([[.1, .45], [.2, .44], [.245, .385], [.21, .33], [.1, .32]], { smooth: 14, segments: 20, depth: .88 }), design.scarf, { at: [0, .01, .01] })
    const long = outfit === 'ninja' ? 1.35 : 1
    cape.add(lock([[.06, .03, -.08], [.18, -.04, -.24], [.16, -.28 * long, -.34], [.3, -.5 * long, -.44]], [.05, .085, .095, .11], { flat: .2, around: [0, 0, 0] }), design.scarf, {}, surface.cloth)
      .add(lock([[.02, .03, -.08], [-.02, -.06, -.26], [-.12, -.28 * long, -.34], [-.08, -.42 * long, -.46]], [.05, .08, .09, .1], { flat: .2, around: [0, 0, 0] }), fade(design.scarf, design.accent, 0, -.5), {}, surface.cloth)
  }
  buildLegs(design, parts, wears === outfit ? trousers : wears === 'uniform' ? dark : ink, wears === 'vest')
}
