import { fabrics, type Look } from '../avatars'
import { ball, fade, leaf, lock, mirror, moon, petal, plate, star, surface, turned, type P3, type Sculpt } from '@/shared/engine/sculpt'
import type { Design } from './designs'
import { bow, flower, gold } from './parts'
import { shell } from './strands'

const both = [-1, 1] as const

function headset(head: Sculpt) {
  const navy = '#302250'
  const mint = '#6ff7ef'
  const arch = (r: number, width: number, color: string) => {
    const path: P3[] = Array.from({ length: 17 }, (_, i) => {
      const a = (i - 8) * .202
      return [r * Math.sin(a), .048 + r * Math.cos(a), .037 + .095 * Math.cos(a)]
    })
    head.add(lock(path, path.map(() => width), { flat: .71, steps: 48, sides: 12, around: [0, 0, -4] }), color)
  }
  arch(.633, .046, navy)
  arch(.674, .013, mint)
  for (const y of [.247, .311]) {
    const lift = (.31 - y) * .69
    head.add(lock([[.304, y, .562 + lift], [.395, y + .031, .502 + lift], [.466, y + .062, .405 + lift]], [.013, .016, .012], { flat: 1, steps: 12 }), gold, {}, surface.gem)
  }
  for (const side of both) {
    const pad = (x: number, r: number, d: number, color: string) =>
      head.add(turned([[0, d], [r * .82, d], [r, d * .54], [r, -d * .54], [r * .82, -d], [0, -d]], { segments: 32 }).rotateZ(-side * Math.PI / 2), color, { at: [side * x, -.04, .042] })
    pad(.575, .168, .068, navy)
    pad(.632, .148, .03, gold)
    pad(.661, .131, .032, navy)
    pad(.686, .092, .014, mint)
    head.add(plate(star(.066, 4), .013, .005), '#fffdee', { at: [side * .704, -.04, .042], turn: [0, side * 1.57, .17] })
    head.add(ball(.135, .128, .144), navy, { at: [side * .581, .31, -.092] })
    for (const dir of [-1, 1]) {
      head.add(lock(mirror([[.57, .33, -.06], [.6 + dir * .05, .44, -.075], [.63 + dir * .09, .55, -.105], [.655 + dir * .1, .655, -.15]], side),
        [.034, .074, .062, .002], { flat: .34, steps: 28, sides: 14, around: [0, .41, -3] }), dir > 0 ? mint : navy)
    }
    head.add(ball(.077, .074, .105, 2, 16), navy, { at: [side * .581, .33, .029] })
    head.add(plate(star(.102), .037, .009), gold, { at: [side * .601, .345, .136], turn: [-.16, side * .28, side * .25] }, surface.gem)
  }
}

function witchHat(head: Sculpt, dark: string, bright: string, accent: string) {
  const turn: P3 = [-.17, 0, .12]
  const at: P3 = [0, .41, -.06]
  head.add(turned([[.4, .1], [.66, .05], [.82, -.03], [.9, -.085], [.89, -.105], [.8, -.075], [.62, .0], [.38, .03]], { smooth: 34, segments: 64, pleats: 5, pleat: .035 }), fade(bright, dark, .5, .34), { at, turn })
  head.add(turned([[.9, -.082], [.912, -.09], [.905, -.108], [.89, -.105]], { segments: 64, pleats: 5, pleat: .035 }), accent, { at, turn })
  head.add(lock([[0, .0, 0], [0, .15, 0], [.0, .34, -.01], [.04, .52, -.04], [.17, .67, -.09], [.35, .68, -.12], [.47, .57, -.08]], [.585, .54, .37, .24, .15, .095, .012], { flat: 1, sides: 28, steps: 36, around: [0, 0, 9] }), fade(bright, dark, 1.1, .5), { at, turn })
  head.add(turned([[.55, .135], [.572, .125], [.594, .035], [.58, .015]], { segments: 44 }), accent, { at, turn })
  head.add(plate(star(.135), .045, .014), gold, { at: [-.22, .55, .53], turn: [-.2, -.4, .15] }, surface.gem)
  head.add(ball(.05, .05, .04), '#8ff0ff', { at: [-.23, .552, .565] }, surface.gem)
  head.add(lock([[.44, .98, -.13], [.47, .9, -.12], [.475, .82, -.11]], [.007, .007, .007], { flat: 1 }), gold)
  head.add(plate(star(.075), .035), '#fff6d0', { at: [.478, .76, -.1], turn: [0, .3, .2] }, surface.gem)
}

function moonPin(head: Sculpt) {
  const at = shell(-.74, .33, .085)
  head.add(plate(moon(.145), .03, .012), gold, { at, turn: [-.15, -.7, -.5] }, surface.gem)
  head.add(plate(star(.062), .04), '#fff3b5', { at: shell(-.47, .42, .1), turn: [-.2, -.5, .3] }, surface.gem)
  for (const [drop, size] of [[.13, .02], [.05, .024], [-.035, .029]]) head.add(ball(size, size * 1.35, size), '#a9f3ff', { at: shell(-.98, drop, .05) }, surface.gem)
  head.add(lock([shell(-.94, .2, .05), shell(-.98, .08, .05), shell(-.98, -.03, .05)], [.005, .005, .005], { flat: 1 }), gold)
  // A thin circlet with a drop on the forehead.
  const band = Array.from({ length: 23 }, (_, i): P3 => shell((i - 11) * .145, .37 - .02 * Math.cos((i - 11) * .145), .085))
  head.add(lock(band, band.map(() => .014), { flat: 1, steps: 60, sides: 8 }), gold, {}, surface.gem)
  head.add(ball(.03, .042, .02, 2, 14), '#a9f3ff', { at: shell(0, .34, .11) }, surface.gem)
}

function plum(head: Sculpt, accent: string) {
  flower(head, shell(.84, .32, .085), [-.45, .84, 0], .125, '#ff86a6')
  flower(head, shell(1.13, .2, .09), [-.15, 1.13, .5], .088, '#fff2f5')
  for (const x of [1.0, 1.16]) {
    head.add(lock([shell(x, .17, .06), shell(x, .02, .06), shell(x, -.1, .06)], [.01, .01, .01], { flat: 1 }), accent)
      .add(ball(.03), gold, { at: shell(x, -.13, .06) }, surface.gem)
      .add(lock([shell(x, -.15, .06), shell(x, -.2, .06), shell(x, -.25, .06)], [.01, .022, .026], { flat: .8 }), accent)
  }
}

function mandarin(head: Sculpt) {
  const at: P3 = [.02, .77, -.01]
  const fruit = ball(.255, .2, .25, 2.2, 36)
  head.add(fruit, fade('#ffc552', '#ff8a1c', .92, .62), { at }, surface.gem)
  head.add(ball(.06, .018, .06, 2, 14), '#8fbf52', { at: [.02, .963, -.01] })
  head.add(turned([[0, .07], [.02, .06], [.026, 0]], { segments: 10 }), '#7a9b45', { at: [.02, .97, -.01] })
  head.add(plate(leaf(.19), .014, .006).rotateX(-.9), '#6fcf5e', { at: [.03, .985, -.01], turn: [0, 1, -.65] })
  head.add(plate(leaf(.12), .014, .006).rotateX(-.9), '#8bdc72', { at: [.01, .985, 0], turn: [0, -1.4, -.4] })
}

function horns(head: Sculpt) {
  for (const side of both) {
    const [x, y, z] = shell(side * .74, .43, -.03)
    head.add(lock([[x, y, z], [x + side * .13, y + .12, z + .03], [x + side * .21, y + .29, z - .02], [x + side * .15, y + .46, z - .05]], [.1, .088, .055, .004],
      { flat: 1, steps: 26, sides: 20, around: [0, 0, 6] }), fade('#fff3d2', '#9a4238', y + .3, y + .06), {}, surface.gem)
    head.add(lock([[x, y + .02, z], [x + side * .02, y + .035, z + .005]], [.118, .112], { flat: 1, steps: 4, sides: 20, around: [0, 0, 6] }), gold, {}, surface.gem)
  }
}

function headband(head: Sculpt, mane: Sculpt) {
  const cloth = '#2f3566'
  const loop = Array.from({ length: 33 }, (_, i): P3 => {
    const a = Math.PI * 2 * i / 32
    return shell(a, .235 + .035 * Math.cos(a), .022)
  })
  head.add(lock(loop, loop.map(() => .078), { flat: .2, steps: 72, sides: 12, around: [0, .235, 0] }), cloth)
  const at = shell(0, .27, .038)
  head.add(ball(.185, .066, .024, 5, 28), '#e6edf8', { at, turn: [-.2, 0, 0] }, surface.gem)
  head.add(plate(star(.048, 4, .36), .012, .004), '#5a6690', { at: [at[0], at[1], at[2] + .026], turn: [-.2, 0, .4] })
  for (const x of [-.145, .145]) head.add(ball(.011, .011, .009, 2, 10), '#8d99bd', { at: [x, at[1], at[2] + .012] })
  mane.add(ball(.055, .05, .045, 2.4, 14), cloth, { at: [0, .2, -.72] })
  for (const side of both) mane.add(lock([[side * .03, .19, -.73], [side * .13, .06, -.88], [side * .1, -.2, -.88], [side * .26, -.46, -.98]], [.03, .055, .062, .05], { flat: .16, steps: 24, around: [0, 0, 0] }), cloth, {}, surface.cloth)
}

function fedora(head: Sculpt, accent: string) {
  const turn: P3 = [-.13, 0, .15]
  const at: P3 = [.02, .43, -.05]
  const felt = '#2f2538'
  head.add(turned([[.44, .07], [.62, .045], [.77, .02], [.855, .05], [.866, .024], [.77, -.014], [.58, .0], [.42, .0]], { smooth: 34, segments: 56, depth: 1.02 }), felt, { at, turn })
  head.add(turned([[0, .33], [.13, .335], [.32, .39], [.44, .36], [.52, .2], [.565, .0], [.45, -.02]], { smooth: 34, segments: 44, depth: 1.05 }), fade('#55435f', felt, .84, .58), { at, turn })
  head.add(turned([[.545, .125], [.562, .115], [.584, .03], [.574, .012]], { segments: 48, depth: 1.05 }), accent, { at, turn })
  for (const [x, y, z, size, color] of [[-.38, .55, .46, .1, '#e0355a'], [-.51, .52, .34, .075, '#ff7f9a']] as const) {
    for (let i = 0; i < 5; i++) head.add(plate(petal(size), .02, .01).rotateZ(Math.PI * 2 * i / 5), color, { at: [x, y, z], turn: [-.1, -.75, .2] })
    for (let i = 0; i < 4; i++) head.add(plate(petal(size * .58), .02, .01).rotateZ(Math.PI * 2 * i / 4 + .4), '#ff9db3', { at: [x * 1.03, y + .004, z + .03], turn: [-.1, -.75, .2] })
  }
  head.add(plate(leaf(.13), .016, .006), '#4f8f5a', { at: [-.49, .57, .36], turn: [0, -.8, 1.3] })
}

export function buildHeadwear(design: Design, look: Look, head: Sculpt, mane: Sculpt) {
  const [dark, bright] = fabrics[look.fabric].slice(1)
  const { headwear, accent } = design
  if (headwear === 'headset') headset(head)
  if (headwear === 'witch') witchHat(head, dark, bright, accent)
  if (headwear === 'moon') moonPin(head)
  if (headwear === 'ribbon') bow(head, shell(.66, .42, .11), [-.55, .62, -.3], .17, accent)
  if (headwear === 'plum') plum(head, accent)
  if (headwear === 'orange') mandarin(head)
  if (headwear === 'bell') {
    flower(head, shell(-.82, .32, .085), [-.45, -.82, 0], .1, '#fff6df')
    for (const y of [.2, .13]) head.add(lock([shell(-.98, y, .075), shell(-1.12, y + .012, .075), shell(-1.26, y + .03, .06)], [.012, .015, .011], { flat: 1, steps: 10 }), accent, {}, surface.gem)
  }
  if (headwear === 'horns') horns(head)
  if (headwear === 'headband') headband(head, mane)
  if (headwear === 'fedora') fedora(head, accent)

  const covered = headwear === 'witch' || headwear === 'orange' || headwear === 'fedora' || headwear === 'headband' || headwear === 'horns'
  const busy = headwear === 'moon' || headwear === 'plum'
  const crown: P3 = covered ? shell(-1.02, .14, .06) : busy ? shell(.34, .48, .08) : design.ears ? shell(-.42, .47, .07) : [-.359, .525, .437]
  const facing: P3 = covered ? [0, -1.02, 0] : busy ? [-.5, .3, -.22] : [-.5, -.35, .25]
  if (look.pin === 'crown') {
    head.add(turned([[.14, .05], [.15, .03], [.15, -.05], [.12, -.06]], { segments: 26 }), gold, { at: crown, turn: facing }, surface.gem)
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 2 * i / 5
      head.add(turned([[0, .13], [.05, .02], [.05, 0]], { segments: 8 }).translate(Math.sin(a) * .135, .03, Math.cos(a) * .135), i % 2 ? gold : '#ff7a9a', { at: crown, turn: facing }, surface.gem)
    }
  }
  if (look.pin === 'flower') flower(head, crown, facing, .15, '#ffb5cf')
  if (look.pin === 'bow') bow(head, crown, facing, .16, bright)
}
