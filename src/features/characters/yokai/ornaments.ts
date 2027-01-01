import { Shape, TorusGeometry } from 'three'
import { ball, fade, leaf, lock, mirror, plate, star, surface, turned, type P3, type Sculpt } from '@/shared/engine/sculpt'
import type { Joint } from '../doll/doll'
import { bow, flower, gold } from '../doll/parts'
import type { Yokai } from './index'

const sides = [-1, 1]
const red = '#dc2540'
const ink = '#381b33'
const ring = (r: number, w: number) => new TorusGeometry(r, w, 6, 32)
const rod = (path: P3[], w: number, steps = 10) => lock(path, [w, w], { flat: 1, sides: 7, steps })

function bell(part: Sculpt, at: P3, size: number) {
  const [x, y, z] = at
  part.add(ball(size), gold, { at }, surface.gem)
  part.add(ring(size, .006), '#e08c22', { at, turn: [Math.PI / 2, 0, 0] })
  part.add(ball(size * .17, size * .29, .008, 2, 10), ink, { at: [x, y - size * .42, z + size * .88] })
}

/** A silk cord with bead, cap, and spreading tassel. */
function tassel(head: Sculpt, at: P3, length: number, color: string) {
  const [x, y, z] = at
  head.add(rod([at, [x, y - length, z]], .008, 3), gold)
  head.add(ball(.027), color, { at: [x, y - length * .55, z] }, surface.gem)
  head.add(turned([[0, .02], [.024, 0], [.034, -.09], [0, -.084]], { segments: 12, pleats: 6, pleat: .14 }), color, { at: [x, y - length, z] })
  head.add(ball(.026, .016, .026), gold, { at: [x, y - length, z] }, surface.gem)
}

function snowflake(head: Sculpt, at: P3, size: number) {
  const shape = new Shape()
  // Forked arms instead of a five-pointed star.
  shape.moveTo(-.09, 0).lineTo(-.09, .47).lineTo(-.29, .65).lineTo(-.2, .76)
    .lineTo(-.075, .66).lineTo(0, 1).lineTo(.075, .66).lineTo(.2, .76).lineTo(.29, .65)
    .lineTo(.09, .47).lineTo(.09, 0).closePath()
  for (let i = 0; i < 6; i++) {
    head.add(plate(shape, .12, .026).rotateZ(i * Math.PI / 3), '#edffff', { at, scale: size, turn: [-.26, -.51, -.12] }, surface.gem)
  }
  head.add(ball(size * .3, size * .3, size * .25), '#2ddcec', { at }, surface.gem)
}

function umbrella(head: Sculpt) {
  const panels = 16
  const shape = { segments: panels * 4, pleats: panels, pleat: .017 }
  head.add(turned([[0, 1.04], [.11, .998], [.48, .717], [.769, .457], [.778, .423], [.726, .422], [0, .9]], shape),
    (p,c) => c.set(Math.cos(panels / 2 * Math.atan2(p.x, p.z)) < 0 ? '#e73b34' : '#ba193c'))
  head.add(turned([[.694, .535], [.728, .503]], shape), '#ffca78')
  head.add(turned([[0, 1.13], [.064, 1.117], [.064, 1.035], [.143, .99], [0, .953]]), ink)
  head.add(turned([[.063, 1.085], [.069, 1.058]]), gold)
  for (let i = 0; i < panels; i++) {
    const a = (i + .5) * 2 * Math.PI / panels
    head.add(rod([[0, 1, .107], [0, .72, .472], [0, .415, .782]], .009), '#632032', { turn: [0, a, 0] })
    if (i === 3 || i === 12) tassel(head, [Math.sin(a) * .758, .422, Math.cos(a) * .765], .21, '#ee3543')
  }
  // One enamel eye and a curled tongue on the front panel.
  const turn: P3 = [-.58, 0, 0]
  head.add(ball(.203, .176, .083), ink, { at: [0, .669, .548], turn })
  head.add(ball(.177, .149, .082), '#fff6da', { at: [0, .679, .57], turn })
  head.add(ball(.11, .124, .064), '#ffa724', { at: [0, .695, .625], turn })
  head.add(ball(.073, .093, .037), ink, { at: [0, .715, .662], turn })
  head.add(ball(.034), '#ffffff', { at: [-.032, .767, .675] })
  head.add(ball(.098, .05, .032), ink, { at: [0, .456, .777], turn })
  head.add(lock([[0, .46, .788], [.018, .41, .823], [.066, .344, .845], [.139, .313, .83], [.179, .335, .815]],
    [.055, .061, .061, .047, 0], { flat: .43, around: [0, 0, -2] }), '#ff6583')
}

type Decorate = (head: Sculpt, parts: Record<Joint, Sculpt>) => void
export const ornaments: Record<Yokai, Decorate> = {
  kappa(head, { torso }) {
    const turn: P3 = [.34, 0, -.07]
    head.add(turned([[0, .72], [.268, .72], [.303, .756], [.343, .739], [.31, .693], [.18, .594], [0, .58]], { segments: 40 }), '#fff4c0', { turn })
    head.add(ball(.289, .025, .289), '#45dfea', { at: [.05, .683, .241], turn }, surface.gem)
    head.add(ring(.147, .009), '#c7ffff', { at: [.05, .706, .25], turn: [1.91, 0, 0] })
    for (let i = 0; i < 10; i++) {
      const angle = Math.PI * i / 5
      const dip = .12 * Math.max(0, Math.cos(angle))
      head.add(lock([[0, .5, .2], [0, .59 - dip, .34], [0, .68 - dip, .48]], [.081, .102, 0], { around: [0, 3, 0] }), i % 2 ? '#6fbd45' : '#4da844', { turn: [0, angle, 0] })
    }
    flower(head, [-.43, .332, .42], [-.4, -.58, 0], .094, '#ffdf56')
    torso.add(ball(.365, .4, .154), '#39824d', { at: [0, .054, -.237] })
    torso.add(ring(.365, .025), '#efc758', { at: [0, .054, -.237], scale: [1, 1.09, 1] })
    torso.add(ball(.342, .37, .183), '#1c5f49', { at: [0, .054, -.266] })
    torso.add(plate(star(.146, 6, .865), .04, .012), '#76ac40', { at: [0, .054, -.445] })
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * i / 3
      torso.add(ball(.112, .118, .036, 2.4, 12), '#508f42', { at: [Math.sin(a) * .229, .054 + Math.cos(a) * .232, -.395], turn: [.4 * Math.cos(a), -.4 * Math.sin(a), -a] })
    }
  },
  kitsune(head) {
    for (const s of sides) {
      const at: P3 = [s * .51, .205, .33]
      bow(head, at, [-.15, s * .73, s * .31], .098, red)
      tassel(head, [s * .562, .18, .324], .274, red)
      bell(head, [s * .531, .2, .372], .043)
    }
  },
  tanuki(head, { earL, earR, tail, torso }) {
    for (const [s, ear] of [[-1, earR], [1, earL]] as const) {
      ear.add(ball(.172, .183, .111), '#542734', { at: [s * .128, .062, .062] })
      ear.add(ball(.115, .125, .058), '#ffbd85', { at: [s * .138, .07, .13] })
    }
    head.add(plate(leaf(.4), .025, .012), '#76d842', { at: [-.17, .59, .25], turn: [-.42, 0, -1.09], scale: [1.6, 1, 1] })
    head.add(rod([[-.23, .553, .275], [.04, .701, .231], [.205, .782, .192]], .012), '#327739')
    const back: P3 = [-Math.PI / 2, 0, 0]
    torso.add(turned([[0, .204], [.09, .188], [.428, 0], [.42, -.024], [0, -.02]], { segments: 48, pleats: 24, pleat: .023 }), '#db9443', { at: [0, .068, -.3], turn: back })
    torso.add(ring(.42, .024), '#ffcd71', { at: [0, .068, -.303] })
    torso.add(ring(.25, .014), '#99623a', { at: [0, .068, -.408] })
    for (let i = 0; i < 24; i++) {
      const a = Math.PI * i / 12
      torso.add(rod([[0, .184, .104], [0, .003, .42]], .006, 2).rotateY(a), '#b87836', { at: [0, .068, -.3], turn: back })
    }
    tail.add(lock([[0, 0, 0], [.13, -.18, -.31], [.342, -.194, -.54], [.62, -.083, -.62], [.783, .15, -.58], [.77, .39, -.506], [.716, .477, -.46]],
      [.062, .123, .197, .216, .193, .122, 0], { flat: 1, steps: 54, sides: 22, around: [0, 2, 1] }),
    (p, c) => c.set(Math.sin(Math.atan2(p.y - .172, p.x - .354) * 8) > .06 ? '#602c2c' : '#c57542'))
  },
  nekomata(head, { tail }) {
    for (const s of sides) {
      tail.add(lock(mirror([[0, 0, 0], [.2, -.14, -.22], [.52, -.084, -.23], [.704, .18, -.15], [.782, .53, -.103], [.678, .69, -.053], [.603, .633, -.033]], s),
        [.045, .052, .062, .069, .08, .077, .016], { flat: 1, steps: 35, sides: 14, around: [0, 0, 2] }), fade('#9862ae', '#23142f', .72, .49))
      bell(tail, [s * .776, .444, -.095], .084)
    }
    bow(head, [-.48, .292, .368], [-.21, -.56, .25], .123, red)
    bell(head, [-.484, .213, .411], .065)
  },
  yukionna(head) {
    head.add(plate(star(.184, 6, .55), .02, .006), '#66bee7', { at: [-.422, .254, .434], turn: [-.26, -.51, -.12] })
    snowflake(head, [-.436, .264, .463], .172)
    snowflake(head, [-.551, .126, .307], .085)
    tassel(head, [-.565, .11, .295], .21, '#60dafe')
    for (const s of sides) head.add(plate(star(.049, 4, .32), .01, .003), '#8ceaff', { at: [s * .31, .374, .484] }, surface.gem)
  },
  karakasa: umbrella,
  oni(head) {
    for (const s of sides) {
      head.add(lock(mirror([[.28, .38, .31], [.326, .58, .394], [.37, .773, .344], [.358, .927, .242]], s),
        [.135, .113, .07, 0], { flat: 1, sides: 22, steps: 24, around: [0, 0, 2] }), fade('#fff6b2', '#ee8a17', .85, .44), {}, surface.gem)
      head.add(ring(.114, .022), '#60253b', { at: [s * .319, .565, .39], turn: [1.54, 0, -s * .22] })
    }
  },
  zashiki(head) {
    for (const s of sides) {
      bow(head, [s * .5, .202, .338], [-.22, s * .89, s * .45], .153, '#dc1937')
      flower(head, [s * .473, .222, .427], [-.27, s * .69, 0], .088, '#ffddb0')
      tassel(head, [s * .564, .166, .33], .24, '#ff4840')
    }
  },
}
