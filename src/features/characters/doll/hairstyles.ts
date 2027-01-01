import { ball, fade, lock, surface, turned, type P3, type Paint, type Sculpt } from '@/shared/engine/sculpt'
import type { Design, DollName } from './designs'
import { bow, flower } from './parts'
import { bangs, crown, dye, ease, flick, glow, hang, strand, tuft, type Bang, type Hang, type Section } from './strands'

export interface HairPieces { head: Sculpt; mane: Sculpt; tailL: Sculpt; tailR: Sculpt }

const glossy = surface.hair
const both = [-1, 1] as const
const mirrored = (list: Bang[]) => list.map(([a, b, c, ...rest]): Bang => [-a, -b, -c, ...rest])
const pair = (list: Bang[]) => [...mirrored(list), ...list]

const swept: Bang[] = [
  [.1, -.8, -1.0, -.04, .13], [.3, .74, .86, .0, .125], [.14, -.52, -.76, .06, .135], [.28, .48, .52, .06, .12],
  [.18, -.25, -.46, .045, .125, .012], [.24, .22, .13, .05, .1], [.21, -.02, -.19, -.075, .11, .02],
  [.17, -.4, -.66, -.01, .055, .03], [.27, .36, .34, -.005, .05, .03],
]
const wild: Bang[] = [
  ...pair([[.28, .82, 1.04, -.08, .125], [.18, .55, .74, .03, .125], [.1, .32, .42, .08, .11, .01]]),
  [-.04, -.1, -.22, .04, .11, .012], [.02, .08, .05, -.1, .1, .026],
  [-.14, -.42, -.62, -.02, .05, .032], [.14, .44, .6, -.035, .05, .032], [.06, .2, .26, .0, .046, .034],
]
const sides = (sculpt: Sculpt, paint: Paint, azimuth: number, end: number, width: number, options: Hang = {}) => {
  for (const side of both) sculpt.add(hang(side * azimuth, end, width, { ...options, lean: side * (options.lean ?? 0) }), paint, {}, glossy)
}
/** Strands side by side over the back of the head, long ones in the middle. */
function falls(mane: Sculpt, paint: Paint, count: number, from: number, end: number, width: number, options: Hang & { uneven?: number; rounded?: number } = {}) {
  const { uneven = 0, rounded = 0 } = options
  for (let i = 0; i < count; i++) {
    const k = i / (count - 1)
    const outer = Math.abs(k * 2 - 1)
    mane.add(hang(from + (Math.PI * 2 - 2 * from) * k, end + rounded * outer ** 2 + uneven * (i % 2), width,
      { ...options, lift: (options.lift ?? 0) + .03 * (i % 2), wave: (options.wave ?? 0) * (i % 2 ? 1 : -1) }), paint, {}, glossy)
  }
}

/** Hair combed from a parting at the back toward a tie behind each ear. */
function combed(head: Sculpt, paint: Paint) {
  const knot = 1.12
  for (const side of both) {
    for (const [from, width] of [[2.3, .15], [1.93, .13], [1.6, .125], [1.27, .125], [.94, .125], [.6, .12], [.26, .11]]) {
      const rows = [0, .1, .22, .4, .6, .8, 1].map((t): Section => {
        const theta = from + (knot - from) * ease(.02, 1.08, t) + (from > knot ? .09 : -.02) * Math.sin(Math.PI * t)
        const u = Math.PI + .2 - t * 1.62
        const r = .585 + .022 * ease(0, .2, t) - .03 * ease(.75, 1, t)
        return [side * Math.sin(u) * Math.sin(theta) * r, .067 + r * Math.cos(theta), Math.cos(u) * Math.sin(theta) * r * 1.035 - .029,
          width * (1 - .62 * ease(.3, 1, t))]
      })
      head.add(strand(rows, .3, 'scalp', 28), paint, {}, glossy)
    }
    for (const [u, drop, width] of [[.2, -.53, .06], [.56, -.565, .062], [.9, -.51, .055]]) {
      const x = side * Math.sin(u), z = -Math.cos(u)
      head.add(strand([[x * .34, -.24, z * .36, width], [x * .41, -.39, z * .42 - .02, width], [x * .45, drop, z * .4 - .02, 0]], .5, [x, .2, z], 14), paint, {}, glossy)
    }
  }
}

/** A springy strand on the crown. */
function sprig(head: Sculpt, paint: Paint, path: Section[]) {
  head.add(strand(path, .5, [0, .2, 1], 20), paint, {}, glossy)
}

const tails = ({ tailL, tailR }: HairPieces) => [[tailL, 1], [tailR, -1]] as const
const swing = (tail: Sculpt, side: number, paint: Paint, path: Section[], depth = .68) =>
  tail.add(strand(path.map(([x, y, z, w]) => [x * side, y, z, w]), depth, [side * .12, .02, 1], 44), paint, {}, glossy)

function lyra(pieces: HairPieces, design: Design, paint: Paint) {
  const { head } = pieces
  const fringe = (rows: Section[], x = 0) => head.add(strand(rows, .52, [x, .48, 1]), paint, {}, glossy)
  for (const side of both) {
    const curl = (rows: Section[]) => fringe(rows.map(([x, y, z, w]) => [side * x, y, z, w]), side * .85)
    curl([[.18, .58, .17, .07], [.39, .45, .296, .145], [.508, .18, .277, .115], [.504, -.15, .302, .088], [.446, -.335, .349, .05], [.287, -.513, .37, 0]])
    curl([[.13, .61, .204, .06], [.312, .48, .34, .148], [.44, .262, .392, .123], [.473, .017, .364, .082], [.425, -.161, .39, .044], [.341, -.261, .421, 0]])
    curl([[.09, .605, .21, .045], [.255, .503, .394, .105], [.337, .319, .49, .09], [.363, .163, .492, .054], [.414, .016, .439, 0]])
  }
  fringe([[-.075, .62, .13, .06], [-.154, .544, .372, .144], [-.245, .36, .49, .132], [-.288, .188, .534, .093], [-.238, .079, .538, 0]], -.35)
  fringe([[-.09, .609, .195, .04], [-.164, .48, .441, .089], [-.178, .288, .56, .079], [-.185, .139, .568, .052], [-.087, .007, .56, 0]], -.23)
  fringe([[.018, .605, .204, .064], [.092, .53, .414, .138], [.209, .332, .532, .12], [.214, .191, .551, .078], [.279, .045, .519, 0]], .21)
  fringe([[.027, .593, .211, .05], [.074, .46, .495, .095], [.113, .27, .574, .08], [.139, .133, .564, .045], [.212, .051, .538, 0]], .16)
  fringe([[-.04, .628, .12, .04], [-.081, .57, .391, .113], [-.101, .386, .56, .123], [-.079, .173, .601, .096], [-.025, .021, .592, .056], [.06, -.133, .544, 0]])
  fringe([[-.118, .481, .428, .04], [-.155, .285, .563, .055], [-.138, .108, .585, .045], [-.077, -.046, .554, 0]])
  combed(head, paint)
  const long = dye(design.hair, -.61, -1.75)
  for (const [tail, side] of tails(pieces)) {
    swing(tail, side, long, [[-.13, .006, 0, .086], [.048, .054, -.023, .133], [.197, -.073, -.083, .153], [.26, -.386, -.127, .177],
      [.32, -.784, -.145, .189], [.456, -1.141, -.086, .163], [.478, -1.452, .027, .135], [.406, -1.679, .15, .086], [.226, -1.829, .266, 0]])
    swing(tail, side, long, [[-.09, 0, .035, .052], [.073, -.044, .058, .09], [.148, -.295, .049, .112], [.171, -.62, .035, .128],
      [.179, -.938, .065, .107], [.136, -1.189, .103, .081], [.035, -1.352, .152, .048], [-.093, -1.37, .208, 0]])
    swing(tail, side, long, [[-.106, 0, -.037, .046], [.107, .02, -.14, .096], [.285, -.192, -.254, .125], [.35, -.61, -.275, .135],
      [.502, -.833, -.25, .102], [.608, -1.015, -.202, .069], [.7, -1.126, -.164, 0]])
    swing(tail, side, long, [[-.09, .038, .03, .047], [.098, .062, .07, .072], [.203, -.186, .075, .065], [.264, -.527, .046, .059],
      [.34, -.858, .033, .047], [.479, -1.16, .04, .033], [.508, -1.385, .146, 0]], .52)
  }
}

function noa({ head, mane }: HairPieces, design: Design, paint: Paint) {
  bangs(head, paint, swept)
  const long = dye(design.hair, -.3, -1.0)
  sides(head, paint, 1.0, -.42, .095, { curl: -.1, lift: .012 })
  sides(mane, long, 1.24, -.86, .125, { spread: .2, wave: .05, curl: .22 })
  falls(mane, long, 9, 1.5, -1.06, .165, { spread: .26, wave: .09, curl: .3, uneven: .1, rounded: .1 })
}

function sora({ head, mane }: HairPieces, design: Design, paint: Paint) {
  bangs(head, paint, [...pair([[.62, .72, .74, .015, .13], [.36, .43, .44, .045, .125, .012], [.12, .145, .15, .035, .12]])], true)
  bangs(head, paint, [[-.02, -.01, .03, -.045, .05, .03], [-.26, -.28, -.3, .0, .04, .03]])
  sides(head, paint, .98, -.36, .105, { blunt: true, lift: .02 })
  const long = dye(design.hair, -.4, -1.3)
  sides(mane, long, 1.24, -1.12, .115, { spread: .06 })
  falls(mane, long, 9, 1.5, -1.36, .168, { spread: .1, curl: .06, uneven: .07, rounded: .12 })
}

function momo(pieces: HairPieces, design: Design, paint: Paint) {
  const { head } = pieces
  bangs(head, paint, [
    ...pair([[.24, .82, .98, -.08, .125], [.13, .55, .72, .045, .13], [.06, .27, .4, .06, .125, .01]]),
    [0, .0, .04, -.1, .1, .024], [.05, .17, .22, -.01, .05, .034], [-.1, -.42, -.55, -.015, .05, .032],
  ])
  sides(head, paint, 1.06, -.42, .09, { curl: -.16, lift: .01 })
  combed(head, paint)
  // Two small loops on the crown read as a heart.
  for (const side of both) sprig(head, paint, [[0, .62, .02, .03], [side * .06, .74, .03, .032], [side * .15, .81, .05, .03], [side * .2, .74, .07, .022], [side * .12, .68, .09, 0]])
  const long = dye(design.hair, -.35, -1.15)
  for (const [tail, side] of tails(pieces)) {
    swing(tail, side, long, [[-.13, .0, 0, .085], [.06, .07, -.02, .15], [.24, -.06, -.05, .19], [.34, -.36, -.06, .215], [.31, -.7, -.02, .19], [.17, -.95, .07, .13], [.02, -1.04, .17, .07], [-.05, -.94, .24, 0]], .72)
    swing(tail, side, long, [[-.09, .02, .04, .055], [.12, .03, .1, .11], [.25, -.2, .12, .135], [.24, -.5, .14, .125], [.12, -.72, .2, .08], [-.0, -.76, .27, 0]])
    swing(tail, side, long, [[-.1, .02, -.05, .05], [.16, .04, -.17, .12], [.4, -.18, -.24, .15], [.52, -.52, -.23, .14], [.56, -.82, -.14, .1], [.68, -.98, -.04, .05], [.8, -.96, .02, 0]])
    tail.add(ball(.09, .1, .1, 2.2, 16), '#fff6f4', { at: [side * -.02, .02, 0] })
    bow(tail, [side * .04, .06, .12], [-.2, side * .5, side * -.3], .13, design.accent, '#fff3f0')
  }
}

function kohaku({ head, mane }: HairPieces, design: Design, paint: Paint) {
  bangs(head, paint, wild)
  sprig(head, paint, [[.03, .62, .04, .034], [.06, .76, .05, .036], [-.02, .86, .1, .03], [-.16, .87, .16, 0]])
  const long = dye(design.hair, -.5, -1.12)
  sides(head, dye(design.hair, -.2, -.72), 1.02, -.62, .09, { spread: .1, lift: .014 })
  sides(mane, long, 1.26, -.98, .125, { spread: .2, curl: .12 })
  falls(mane, long, 9, 1.52, -1.22, .165, { spread: .22, curl: .1, uneven: .16, rounded: .12 })
}

function hina({ head, mane }: HairPieces, design: Design, paint: Paint) {
  bangs(head, paint, mirrored(swept))
  sprig(head, paint, [[-.02, .62, .06, .028], [-.08, .73, .08, .03], [-.18, .77, .13, 0]])
  sides(head, paint, 1.02, -.46, .1, { curl: -.18, lift: .012 })
  layers(mane, paint, [[-.5, 1.24, 9, .15, -.12, .012], [-.26, 1.24, 8, .15, .05, .03]])
  // A side ponytail tied with a big bow.
  const tail = dye(design.hair, .3, -.62)
  const pony = (rows: Section[], depth = .62) => mane.add(strand(rows, depth, [-.45, .15, .9], 34), tail, {}, glossy)
  pony([[-.2, .48, -.2, .06], [-.36, .66, -.22, .12], [-.6, .62, -.24, .15], [-.78, .32, -.24, .16], [-.8, -.02, -.2, .13], [-.72, -.32, -.14, .07], [-.8, -.5, -.08, 0]])
  pony([[-.22, .5, -.24, .05], [-.42, .72, -.28, .1], [-.7, .66, -.32, .12], [-.94, .34, -.32, .12], [-.98, .02, -.28, .08], [-1.1, -.2, -.24, 0]])
  pony([[-.2, .46, -.16, .05], [-.36, .58, -.12, .08], [-.54, .44, -.1, .1], [-.64, .14, -.1, .09], [-.6, -.14, -.06, .05], [-.52, -.28, -.02, 0]], .5)
  mane.add(ball(.1, .1, .07, 2.4, 18), '#fff3e2', { at: [-.33, .61, -.2], turn: [.2, .5, .6] })
  bow(mane, [-.37, .63, .0], [-.2, -.45, .28], .19, design.accent, '#fff3e2')
}

function mikan({ head, mane }: HairPieces, design: Design, paint: Paint) {
  bangs(head, paint, [
    ...pair([[.26, .84, 1.02, -.07, .13], [.15, .57, .76, .04, .14], [.05, .27, .42, .07, .14, .01]]),
    [0, .0, -.05, -.05, .095, .024], [.1, .42, .6, -.02, .05, .032], [-.05, -.17, -.26, .0, .048, .034],
  ])
  sprig(head, paint, [[.03, .62, .04, .036], [.09, .75, .06, .038], [.04, .85, .1, .03], [-.08, .87, .14, 0]])
  sprig(head, paint, [[.07, .62, .0, .03], [.17, .7, .02, .03], [.27, .72, .05, 0]])
  const short = dye(design.hair, -.1, -.56)
  sides(head, short, 1.02, -.4, .1, { curl: -.16, lift: .012 })
  layers(mane, short, [[-.5, 1.24, 9, .15, .2, 0], [-.3, 1.24, 8, .15, .22, .02], [-.06, 1.2, 7, .15, .17, .045]])
}

function mochi(pieces: HairPieces, design: Design, paint: Paint) {
  const { head } = pieces
  bangs(head, paint, [...pair([[.24, .8, .96, -.06, .15], [.1, .42, .54, .075, .165]]), [0, -.03, -.08, .04, .15, .016], [.05, .2, .26, .02, .05, .03]])
  combed(head, paint)
  sides(head, paint, 1.06, -.36, .1, { curl: -.2, lift: .01 })
  const soft = dye(design.hair, -.2, -.85)
  for (const [tail, side] of tails(pieces)) {
    swing(tail, side, soft, [[-.12, .02, .0, .1], [.07, .06, .01, .185], [.2, -.14, .02, .225], [.23, -.42, .05, .225], [.15, -.67, .1, .17], [.04, -.8, .15, .1], [-.04, -.82, .19, 0]], .74)
    swing(tail, side, soft, [[-.08, .02, .06, .06], [.08, -.02, .15, .1], [.12, -.3, .2, .11], [.06, -.55, .24, .07], [-.02, -.64, .26, 0]], .6)
    flower(tail, [side * .05, -.02, .22], [0, side * .35, 0], .1, '#fffaf0')
  }
}

function yuki({ head, mane }: HairPieces, design: Design, paint: Paint) {
  bangs(head, paint, [
    [-.5, -.7, -.86, -.01, .13], [.52, .74, .86, .0, .13], [-.28, -.42, -.55, .045, .13], [.3, .46, .54, .05, .125, .01], [-.08, -.13, -.23, .03, .125, .014], [.12, .16, .13, -.06, .11, .022],
    [-.2, -.3, -.4, -.015, .048, .034], [.2, .32, .38, -.01, .046, .034],
  ])
  sprig(head, paint, [[0, .62, .02, .034], [-.03, .76, .04, .036], [.08, .84, .1, .03], [.18, .78, .14, 0]])
  const long = dye(design.hair, -.12, -.76)
  sides(head, long, 1.0, -.52, .1, { curl: -.22, lift: .014 })
  sides(mane, long, 1.24, -.62, .135, { curl: -.3, spread: .1 })
  falls(mane, long, 9, 1.55, -.74, .17, { curl: -.42, spread: .14, uneven: .06, rounded: .06 })
}

type Tuft = [number, number, number, number, number, number?, number?]
function tufts(sculpt: Sculpt, design: Design, list: Tuft[]) {
  for (const [azimuth, y, length, width, rise, twist, bend] of list) {
    const { mesh, root, tip } = tuft(azimuth, y, length, width, rise, twist, bend)
    sculpt.add(mesh, glow(design.hair, root, tip), {}, glossy)
  }
}
/** A row of spikes around the back, uneven on purpose. */
const row = (y: number, from: number, count: number, length: number, width: number, rise: number, bend = 0): Tuft[] =>
  Array.from({ length: count }, (_, i) => {
    const k = i / (count - 1)
    const odd = Math.sin(i * 2.7 + y * 9)
    return [from + (Math.PI * 2 - from * 2) * k, y + .035 * odd, length * (1 + .16 * odd), width, rise + .12 * odd, .3 * odd, bend]
  })
const twins = (list: Tuft[]) => list.flatMap(([a, y, l, w, r, t = 0, b]): Tuft[] => [[a, y, l, w, r, t, b], [-a, y + .02, l * .93, w, r + .05, -t, b]])

/** Overlapping locks around the back: height of the tips, first azimuth, count, width, how far the tips flick, and lift. */
function layers(sculpt: Sculpt, paint: Paint, list: [number, number, number, number, number, number][]) {
  for (const [end, from, count, width, reach, lift] of list) for (let i = 0; i < count; i++) {
    const k = i / (count - 1)
    const odd = Math.sin(i * 2.4 + end * 7)
    sculpt.add(flick(from + (Math.PI * 2 - from * 2) * k, end + .05 * odd, width, reach * (1 + .3 * odd), lift + .008 * (i % 2), .16 * odd), paint, {}, glossy)
  }
}

function sideburns(head: Sculpt, paint: Paint, end: number, width = .082) {
  sides(head, paint, 1.04, end, width, { lift: -.004 })
  sides(head, paint, 1.26, end - .04, width * 1.1)
}

function ryu({ head, mane }: HairPieces, design: Design, paint: Paint) {
  bangs(head, paint, [
    [-.34, -.88, -1.12, -.02, .13], [.34, .88, 1.12, -.04, .13], [-.22, -.6, -.82, .07, .135], [.22, .6, .78, .06, .135], [-.12, -.32, -.5, .02, .125, .014], [.12, .32, .42, .09, .125, .014],
    [-.02, -.06, -.17, .1, .12, .02], [.05, .12, .13, -.03, .1, .03], [-.17, -.46, -.66, .1, .06, .036], [.26, .74, .96, .1, .06, .036],
  ])
  sideburns(head, paint, -.28)
  layers(mane, dye(design.hair, -.1, -.6), [[-.42, 1.6, 8, .15, .16, 0]])
  tufts(mane, design, [
    ...row(-.12, 1.55, 7, .4, .2, -.75, .1), ...row(.12, 1.35, 6, .48, .23, .4, .1), ...row(.34, 1.02, 7, .52, .23, .95, .06),
    ...twins([[.42, .43, .26, .15, 1.5, .35, .02], [.86, .4, .3, .16, 1.0, .4, .04]]),
    ...twins([[.62, .5, .44, .2, .8, .3, .04], [.24, .55, .52, .2, 1.1, .3, .02], [1.6, .52, .5, .22, .7, .2, .08]]), [Math.PI, .58, .55, .24, .9, .1, .06], [.0, .6, .56, .19, 1.4, -.1, .0],
  ])
}

function kuro({ head, mane }: HairPieces, design: Design, paint: Paint) {
  bangs(head, paint, [
    [-.3, -.86, -1.1, -.13, .12], [.3, .86, 1.1, -.12, .12], [-.2, -.6, -.82, .0, .125], [.2, .6, .8, .03, .125], [-.12, -.36, -.54, .035, .115, .012], [.12, .37, .46, -.01, .115, .014],
    [-.04, -.13, -.26, -.05, .11, .02], [.04, .12, .1, .03, .1, .026], [.0, .0, -.05, -.12, .055, .034], [.16, .48, .64, -.06, .05, .034], [-.16, -.48, -.68, -.06, .05, .034],
  ])
  sideburns(head, paint, -.34)
  const tipped = dye(design.hair, .1, -.56)
  layers(mane, tipped, [[-.54, 1.5, 8, .15, .12, 0], [-.34, 1.36, 8, .15, .2, .02], [-.1, 1.2, 8, .15, .19, .045], [.14, 1.0, 7, .14, .15, .07]])
  sprig(head, paint, [[-.02, .62, .0, .034], [-.05, .7, .02, .038], [-.14, .76, .07, .026], [-.22, .74, .11, 0]])
  sprig(head, paint, [[.05, .62, -.04, .034], [.13, .69, -.05, .034], [.24, .7, -.02, 0]])
}

function hayate({ head, mane }: HairPieces, design: Design, paint: Paint) {
  sideburns(head, paint, -.2, .075)
  bangs(head, paint, [[-.86, -1.0, -1.1, .02, .07], [.86, 1.0, 1.1, .0, .07]])
  layers(mane, dye(design.hair, -.1, -.56), [[-.4, 1.6, 8, .14, .18, 0]])
  tufts(mane, design, [...row(-.12, 1.5, 8, .36, .18, -.8, .08), ...row(.1, 1.35, 7, .4, .2, .35, .06), ...row(.34, 1.02, 8, .44, .2, .9, .04)])
  // Pushed up by the headband: a short row in front, the long ones behind it.
  tufts(head, design, [
    ...twins([[.98, .36, .27, .15, .9, .5, .02], [.62, .38, .32, .16, 1.2, .5, .02], [.24, .4, .37, .16, 1.5, .45, .0]]),
    ...twins([[.8, .5, .42, .19, .8, .3, .04], [.28, .54, .5, .19, 1.1, .3, .02], [1.7, .52, .46, .2, .6, .2, .06]]), [Math.PI, .57, .48, .22, .8, .1, .05],
  ])
}

function shion({ head, mane }: HairPieces, design: Design, paint: Paint) {
  const curtain: Bang[] = [[.02, .74, .98, -.14, .125], [-.02, .46, .7, .02, .125], [-.08, .2, .42, .075, .115, .012]]
  bangs(head, paint, [...curtain.map(([a, b, c, ...rest]): Bang => [a + .12, b + .06, c + .04, ...rest]), ...mirrored(curtain), [-.04, -.03, .03, -.06, .05, .03]])
  sideburns(head, dye(design.hair, -.1, -.5), -.42, .078)
  const long = dye(design.hair, -.2, -1.1)
  falls(mane, dye(design.hair, -.24, -.8), 9, 1.55, -.54, .17, { curl: -.24, uneven: .05 })
  const tail = (rows: Section[]) => mane.add(strand(rows, .85, [.7, .25, -.7], 36), long, {}, glossy)
  tail([[.0, -.26, -.42, .05], [.09, -.42, -.55, .09], [.28, -.6, -.58, .125], [.48, -.86, -.4, .12], [.56, -1.12, -.14, .08], [.5, -1.32, .04, 0]])
  tail([[.02, -.3, -.42, .04], [.18, -.42, -.6, .065], [.42, -.6, -.6, .085], [.64, -.82, -.42, .07], [.74, -1.02, -.24, .04], [.82, -1.1, -.12, 0]])
  mane.add(ball(.15, .05, .13, 2.4, 20), design.accent, { at: [.13, -.44, -.59], turn: [-.45, 0, .75] })
}

export type Haircut = DollName | 'bob' | 'crop'
const styles: Record<Haircut, (pieces: HairPieces, design: Design, paint: Paint) => void> = {
  bob({ head, mane }, design, paint) {
    bangs(head, paint, pair([[.62, .76, .88, -.02, .134], [.38, .49, .54, .018, .139], [.13, .16, .17, .028, .12]]), true)
    sides(head, paint, 1.04, -.39, .106, { blunt: true, curl: -.09 })
    falls(mane, dye(design.hair, -.17, -.53), 13, 1.26, -.51, .132, { blunt: true, curl: -.07, rounded: .06 })
  },
  crop({ head, mane }, design, paint) {
    bangs(head, paint, swept)
    sides(head, paint, 1.03, -.24, .114, { curl: -.07 })
    falls(mane, dye(design.hair, -.11, -.47), 12, 1.29, -.42, .153, { curl: .08, uneven: .06 })
  },
  Noa: noa, Lyra: lyra, Sora: sora, Momo: momo, Kohaku: kohaku, Hina: hina, Mikan: mikan, Mochi: mochi, Yuki: yuki, Ryu: ryu, Kuro: kuro, Hayate: hayate, Shion: shion,
}

export function buildHair(name: Haircut, design: Design, pieces: HairPieces) {
  const paint = dye(design.hair)
  pieces.head.add(crown(), paint, {}, glossy)
  styles[name](pieces, design, paint)
}

export function buildEars(design: Design, left: Sculpt, right: Sculpt) {
  const { light, base, tip } = design.hair
  for (const [ear, side] of [[left, 1], [right, -1]] as const) {
    if (design.ears === 'bunny') {
      // One ear stands, the other one flops over.
      const path: Section[] = side > 0 ? [[-.08, -.12, 0, .09], [-.02, .2, -.02, .13], [.08, .48, -.02, .15], [.26, .66, .03, .13], [.42, .6, .1, .07], [.48, .5, .13, 0]]
        : [[-.08, -.12, 0, .09], [-.02, .2, -.02, .13], [.04, .5, -.03, .152], [.09, .78, -.03, .115], [.12, .97, -.02, 0]]
      const outer = design.hair.light === '#ffffff' ? '#ffffff' : '#fff5f1'
      ear.add(strand(path.map(([x, y, z, w]) => [x * side, y, z, w]), .42, [0, .1, 1], 34), outer)
      ear.add(strand(path.map(([x, y, z, w]) => [x * side, y * .93 + .02, z + .05, w * .56]), .3, [0, .1, 1], 30), '#ffb3c6')
    } else if (design.ears) {
      const tall = design.ears === 'fox' ? .44 : .35
      const cone = (width: number, height: number, depth: number) =>
        turned([[0, height], [width * .13, height * .95], [width * .4, height * .7], [width * .74, height * .36], [width, 0], [width * .95, -.12], [0, -.14]], { depth, square: 2.2, segments: 26, smooth: 18 })
      const lean: P3 = [-.12, side * .24, side * -.24]
      ear.add(cone(.2, tall, .52), fade(design.ears === 'fox' ? '#5a2f2c' : light, base, tall * .86, tall * .5), { turn: lean })
      ear.add(cone(.125, tall * .72, .36), '#ffbdb4', { turn: lean, at: [0, .01, .066] })
      for (const [x, w] of [[-.05, .05], [.03, .055]]) ear.add(strand([[x, -.09, .1, w], [x * 1.1, .02, .135, w * .9], [x * .5 + side * .02, .15, .11, 0]], .5, [0, .1, 1], 12), tip, { turn: lean })
    }
  }
}

export function buildTail(design: Design, tail: Sculpt) {
  const { light, base, tip } = design.hair
  if (design.tail === 'dragon') {
    const path: P3[] = [[0, 0, 0], [.06, -.2, -.24], [.26, -.34, -.42], [.52, -.2, -.5], [.66, .06, -.46]]
    tail.add(lock(path, [.1, .1, .085, .06, .03], { flat: 1, steps: 28, sides: 18, around: [0, 1, 0] }), fade(light, base, .0, -.34))
    for (const [x, y, z, size] of [[.07, -.1, -.24, .075], [.24, -.23, -.44, .07], [.45, -.15, -.55, .06]])
      tail.add(turned([[0, size * 1.5], [size * .5, 0], [0, -.01]], { segments: 14, depth: .5 }), design.accent, { at: [x, y, z], turn: [-.5, .4, -.3] }, surface.gem)
    for (const [x, w, color] of [[0, .1, '#ff6a2c'], [.09, .075, '#ffb52e'], [-.08, .07, '#ffd95e']] as const)
      tail.add(strand([[.62 + x * .3, -.02, -.46, w * .5], [.65 + x, .12, -.46, w], [.66 + x * 1.3, .26, -.44, w * .7], [.7 + x * .8, .4, -.42, 0]], .5, [.2, 0, 1], 16), color)
  }
  if (design.tail === 'puff') {
    tail.add(ball(.115, .11, .11, 2, 22), '#ffffff', { at: [0, .02, -.08] })
    for (let i = 0; i < 6; i++) tail.add(ball(.05, .05, .05, 2, 12), '#ffffff', { at: [Math.cos(i * 1.05) * .075, .02 + Math.sin(i * 1.05) * .075, -.13] })
  }
  if (design.tail === 'cat') tail.add(lock([[0, 0, 0], [.1, -.02, -.24], [.3, .16, -.36], [.32, .46, -.32], [.46, .64, -.26], [.6, .6, -.22]], [.05, .06, .062, .064, .06, .02],
    { flat: 1, steps: 34, sides: 16 }), fade(tip, base, .56, .42))
  if (design.tail === 'fox') {
    const fur = fade(tip, base, .62, .34)
    const brush = (rows: Section[]) => tail.add(strand(rows, .84, [-.2, .35, 1], 36), fur, {}, glossy)
    brush([[0, 0, 0, .05], [.13, -.1, -.22, .13], [.38, -.06, -.4, .21], [.6, .18, -.44, .24], [.66, .5, -.42, .18], [.54, .82, -.4, 0]])
    brush([[.1, -.06, -.2, .05], [.36, .02, -.44, .14], [.5, .26, -.52, .17], [.5, .5, -.52, .12], [.36, .7, -.5, 0]])
    brush([[.12, -.12, -.2, .05], [.46, -.12, -.34, .13], [.76, .12, -.36, .15], [.86, .4, -.36, .1], [.84, .6, -.36, 0]])
  }
}

export function buildEarlobes(face: Sculpt, skin: string) {
  for (const side of both) face.add(ball(.052, .085, .048, 2.2, 16), skin, { at: [side * .52, -.1, .02], turn: [0, side * .3, 0] }, surface.skin)
}

