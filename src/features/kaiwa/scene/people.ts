import { TorusGeometry } from 'three'
import { designs, type Design, type Hair } from '@/features/characters/doll/designs'
import { assembleDoll, type Joint } from '@/features/characters/doll/doll'
import type { Haircut } from '@/features/characters/doll/hairstyles'
import { drape, gold } from '@/features/characters/doll/parts'
import { presets, type Look } from '@/features/characters/avatars'
import { ball, fade, lock, plate, Sculpt, star, surface, turned, type P3 } from '@/shared/engine/sculpt'
import type { PersonId } from '../talks'
import type { Gait } from './walk'

export type Person = PersonId | 'worker' | 'neighbor'
type Parts = Record<Joint, Sculpt>
interface Role extends Partial<Pick<Look, 'fabric' | 'cut'>> { haircut: Haircut; design: Design; gait?: Gait; dress?: (head: Sculpt, parts: Parts) => void }

const black: Hair = { light: '#5a4b5c', base: '#2b2230', blend: '#2a1f33', tip: '#4a3448', shade: [.55, .42, .62], glow: [.66, .56, .7] }
const brown: Hair = { light: '#b9805c', base: '#6e4030', blend: '#5d3329', tip: '#8d5a40', shade: [.58, .4, .46], glow: [1, .8, .64] }
const silver: Hair = { light: '#ffffff', base: '#dcd8e2', blend: '#c6bfd0', tip: '#eee9f2', shade: [.66, .6, .72], glow: [1, .98, .96] }
const eyes: Pick<Design['face'], 'iris' | 'lash' | 'brow'> = { iris: ['#2c1a1c', '#6d4030', '#d89a62'], lash: '#2a1a22', brow: '#4a3038' }

/** A peaked cap. */
function cap(head: Sculpt, cloth: string, band: string, badge: string) {
  const at: P3 = [0, .375, -.035], turn: P3 = [-.1, 0, 0]
  head.add(turned([[.5, -.06], [.598, -.05], [.606, .03], [.604, .1], [.5, .11]], { smooth: 20, segments: 48, depth: 1.03 }), band, { at, turn })
  head.add(turned([[0, .31], [.36, .315], [.62, .29], [.712, .235], [.69, .17], [.6, .09], [.48, .07]], { smooth: 34, segments: 52, depth: 1.02 }), fade(cloth, '#171a33', .78, .36), { at, turn })
  head.add(turned([[.69, .256], [.716, .242], [.718, .226], [.694, .214]], { smooth: 10, segments: 52, depth: 1.02 }), band, { at, turn })
  const peak = ball(.47, .03, .25, 2.5, 30)
  const p = peak.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - .34 * (p.getX(i) / .5) ** 2 * .36 - Math.max(0, p.getZ(i)) * .3)
  peak.computeVertexNormals()
  head.add(peak, '#1a1824', { at: [0, .345, .53], turn: [.12, 0, 0] }, surface.gem)
  head.add(ball(.075, .085, .022, 2.6, 18), gold, { at: [0, .56, .645], turn: [-.24, 0, 0] }, surface.gem)
  head.add(plate(star(.045), .016, .005), badge, { at: [0, .562, .67], turn: [-.24, 0, 0] }, surface.gem)
}

function glasses(head: Sculpt, rim: string) {
  for (const side of [-1, 1]) {
    head.add(new TorusGeometry(.148, .011, 8, 40).scale(1.08, .92, 1), rim, { at: [side * .2, -.115, .527], turn: [0, side * .3, 0] }, surface.gem)
    head.add(lock([[side * .35, -.09, .47], [side * .5, -.06, .27], [side * .54, -.07, .02]], [.011, .01, .009], { flat: 1, sides: 6 }), rim, {}, surface.gem)
  }
  head.add(lock([[-.055, -.1, .568], [0, -.085, .58], [.055, -.1, .568]], [.01, .01], { flat: 1, sides: 6 }), rim, {}, surface.gem)
}

function apron(parts: Parts, cloth: string, line: string, wide: number) {
  const front = (profile: [number, number][], spread: number) => drape(profile, spread, .012).rotateY(Math.PI)
  parts.torso.add(front([[.15 + wide, .3], [.158 + wide, .2], [.152 + wide, .08], [.16 + wide, .0]], .3), cloth)
  for (const s of [-1, 1]) parts.torso.add(lock([[s * .1, .29, .135 + wide * .7], [s * .105, .37, .06], [s * .07, .38, -.07], [s * .05, .2, -.135 - wide]], [.014, .014], { flat: .35, around: [0, .25, 0] }), cloth)
  parts.skirt.add(front([[.168 + wide, .0], [.222 + wide, -.1], [.28 + wide, -.25], [.3 + wide, -.33]], .36), cloth, {}, surface.cloth)
  parts.skirt.add(front([[.284 + wide, -.262], [.305 + wide, -.332]], .364), line, { scale: [1.012, 1, 1.012] }, surface.cloth)
  parts.skirt.add(ball(.07, .05, .012, 5, 16), line, { at: [0, -.13, .24 + wide], turn: [-.35, 0, 0] }, surface.cloth)
}

const clear = (...list: Sculpt[]) => list.forEach(part => part.drop())

/** The Shion haircut ends with two tails and their ribbon. */
const noPonytail = (parts: Parts) => parts.mane.drop(3)

/** Long trousers and sneakers. */
function trousers(parts: Parts, cloth: string, shoe: string) {
  clear(parts.hips, parts.skirt, parts.legL, parts.legR, parts.shinL, parts.shinR)
  const weave = { smooth: 16, segments: 22, square: 2.3 }
  parts.hips.add(turned([[0, .09], [.14, .07], [.166, .0], [.17, -.07], [.1, -.13], [0, -.14]], { smooth: 16, segments: 28, square: 2.3, depth: .84 }), cloth)
  for (const side of ['L', 'R'] as const) {
    parts[`leg${side}`].add(turned([[0, .05], [.092, .02], [.094, -.1], [.086, -.25], [.08, -.34], [0, -.39]], weave), cloth)
    const shin = parts[`shin${side}`]
    shin.add(turned([[0, .07], [.078, .01], [.079, -.1], [.077, -.2], [.08, -.29], [.066, -.3], [0, -.29]], weave), cloth)
    shin.add(turned([[0, -.24], [.05, -.25], [.052, -.33], [0, -.34]], { segments: 16 }), '#fffaf4')
    shin.add(ball(.074, .052, .122, 2.6, 22), shoe, { at: [0, -.33, .04] })
    shin.add(ball(.08, .018, .13, 2.8, 22), '#ffffff', { at: [0, -.368, .04] })
    for (const z of [.07, .1]) shin.add(ball(.034, .007, .009, 3, 10), '#ffffff', { at: [0, -.286 - (z - .07) * .5, z], turn: [.45, 0, 0] })
  }
}

/** Short sleeves over bare arms. */
function shortSleeves(parts: Parts, skin: string, cloth: string, hem: string) {
  clear(parts.armL, parts.armR, parts.foreL, parts.foreR)
  for (const side of ['L', 'R'] as const) {
    parts[`arm${side}`].add(turned([[0, .04], [.049, .012], [.046, -.1], [.0455, -.186], [0, -.224]], { smooth: 16, segments: 20 }), skin, {}, surface.skin)
      .add(turned([[0, .058], [.05, .048], [.066, .0], [.071, -.07], [.074, -.115], [.05, -.118]], { smooth: 18, segments: 24, square: 2.2 }), cloth)
      .add(turned([[.066, -.1], [.0775, -.103], [.0785, -.122], [.064, -.126]], { segments: 24, square: 2.2 }), hem)
    parts[`fore${side}`].add(turned([[0, .034], [.0448, .016], [.0425, -.06], [.033, -.12], [.0268, -.156], [0, -.174]], { smooth: 18, segments: 20 }), skin, {}, surface.skin)
  }
}

/** A kimono down to the ankles. */
function longKimono(parts: Parts, cloth: string, pale: string, mark: string) {
  clear(parts.skirt)
  parts.skirt.add(turned([[.14, .06], [.168, .0], [.19, -.12], [.196, -.3], [.19, -.46], [.18, -.475], [.14, -.46]], { smooth: 30, segments: 40, square: 2.2, depth: .9 }), fade(cloth, pale, -.3, -.5), {}, surface.cloth)
  parts.skirt.add(lock([[.03, .0, .158], [.055, -.15, .178], [.075, -.32, .182], [.085, -.465, .172]], [.009, .01, .01, .008], { flat: .6 }), mark, {}, surface.cloth)
  for (const [x, y, z] of [[-.09, -.34, .165], [-.05, -.41, .172], [-.13, -.4, .135], [.12, -.38, .145]]) parts.skirt.add(ball(.014, .014, .006, 2, 10), mark, { at: [x, y, z], turn: [0, x * 5, 0] }, surface.cloth)
}

const girl = designs.Mikan, boy = designs.Ryu
const bare = { ears: undefined, tail: undefined, headwear: undefined, scarf: undefined }

const roles: Record<Person, Role> = {
  clerk: {
    haircut: 'crop', fabric: 'lagoon',
    design: { ...girl, ...bare, stance: 'calm', socks: '#2f2b3d', accent: '#ff8a4c', fabricColors: ['#1fa8a0', '#7fdcd2'], hair: brown,
      outfit: { top: 'hoodie', sleeve: 'puff', skirt: 'pleat', legs: 'tights', shoes: 'sneaker' }, face: { ...eyes, shape: 'gentle', mouth: 'smile' } },
    dress(_, parts) {
      clear(parts.cape, parts.torso, parts.tail)
      trousers(parts, '#3a4060', '#1fa8a0')
      shortSleeves(parts, '#ffe1d0', '#1fa8a0', '#ffffff')
      parts.torso.add(turned([[.049, .48], [.061, .32]]), '#ffe1d0', {}, surface.skin)
      // Painted by the angle around the body, which keeps the stripes straight.
      const shirt = (p: { x: number; z: number }) => {
        const k = Math.round(Math.atan2(Math.sign(p.x) * Math.abs(p.x) ** 1.1, Math.sign(p.z) * Math.abs(p.z / .9) ** 1.1) / Math.PI * 64)
        return ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ff8a4c', '#ff8a4c', '#ffffff', '#ffffff', '#ffffff', '#1fa8a0', '#1fa8a0', '#1fa8a0', '#ffffff', '#ffffff', '#ffffff'][Math.abs(k) % 16]
      }
      parts.torso.add(turned([[.06, .405], [.128, .372], [.166, .318], [.163, .22], [.158, .11], [.176, .01], [.196, -.1], [.18, -.11]], { smooth: 30, segments: 128, square: 2.2, depth: .9 }), (p, c) => c.set(shirt(p)))
      parts.torso.add(turned([[.07, .43], [.098, .42], [.118, .385], [.1, .365]], { smooth: 14, segments: 30, depth: .92 }), '#1fa8a0')
      parts.torso.add(ball(.042, .024, .008, 6, 14), '#fffdf4', { at: [.082, .25, .148], turn: [-.05, .35, 0] })
      parts.torso.add(ball(.026, .006, .004, 6, 10), '#e0533d', { at: [.083, .252, .157], turn: [-.05, .35, 0] })
    },
  },
  officer: {
    haircut: 'Shion', fabric: 'night', cut: 'sailor',
    design: { ...boy, ...bare, stance: 'proud', accent: '#9fb6e8', skin: '#ffdcc6', hair: black, boy: { outfit: 'coat', trousers: '#23264a', boots: '#17151f' }, face: { ...eyes, shape: 'cool', brows: 'level', mouth: 'smile' } },
    dress(head, parts) {
      noPonytail(parts)
      cap(head, '#2d3470', '#1b1e3a', '#ffffff')
      parts.torso.add(turned([[.178, -.02], [.214, -.035], [.218, -.085], [.196, -.1]], { square: 2.6, depth: .77 }), '#14131c')
      parts.torso.add(ball(.034, .026, .014, 5, 12), '#dfe6fb', { at: [0, -.06, .168] }, surface.gem)
      parts.torso.add(ball(.03, .062, .035, 4, 12), '#14131c', { at: [-.2, -.09, .05] })
      parts.torso.add(lock([[.12, .36, .1], [.16, .29, .15], [.1, .22, .165], [.06, .24, .163]], [.007, .007], { flat: 1, sides: 6, steps: 18 }), '#f4f4ff')
      for (const s of [-1, 1]) parts.torso.add(ball(.062, .012, .034, 4, 14), '#171a33', { at: [s * .165, .392, 0], turn: [0, 0, -s * .3] })
    },
  },
  granny: {
    haircut: 'bob', fabric: 'plum', gait: { stride: .5, swing: .4, splay: .2, narrow: true },
    design: { ...designs.Hina, ...bare, stance: 'shy', socks: '#fffaf4', accent: '#d98a4a', fabricColors: ['#6b4f86', '#d9c4e2'], skin: '#ffdcc8', hair: silver,
      outfit: { top: 'kimono', sleeve: 'kimono', skirt: 'hakama', legs: 'tights', shoes: 'geta' }, face: { ...eyes, shape: 'gentle', lid: .2, brow: '#b9b0c0', brows: 'soft', mouth: 'smile', blush: '#f4a08c' } },
    dress(head, parts) {
      glasses(head, '#8a5a3c')
      longKimono(parts, '#6b4f86', '#a58abb', '#f0dcb0')
      parts.mane.add(ball(.2, .18, .18, 2.2, 26), silver.base, { at: [0, .12, -.36] }, surface.hair)
      parts.mane.add(lock([[-.27, .2, -.38], [0, .13, -.42], [.27, .05, -.4]], [.014, .018, .014], { flat: 1, sides: 8 }), '#c8343f', {}, surface.gem)
      parts.mane.add(ball(.035), gold, { at: [-.28, .205, -.38] }, surface.gem)
      clear(parts.cape)
    },
  },
  attendant: {
    haircut: 'bob', fabric: 'night',
    design: { ...girl, ...bare, stance: 'calm', socks: '#33304a', accent: '#ffcf55', fabricColors: ['#26406e', '#3d68a8'], hair: brown,
      outfit: { top: 'coat', sleeve: 'knit', skirt: 'pleat', legs: 'tights', shoes: 'mary' }, face: { ...eyes, shape: 'gentle', mouth: 'beam' } },
    dress(head) { cap(head, '#31578f', '#c8343f', '#ffffff') },
  },
  florist: {
    haircut: 'bob', fabric: 'pearl',
    design: { ...girl, ...bare, stance: 'calm', socks: '#4a3a34', accent: '#f2a6bd', fabricColors: ['#f3d9c4', '#fff6ea'], hair: brown,
      outfit: { top: 'hoodie', sleeve: 'puff', skirt: 'pleat', legs: 'tights', shoes: 'sneaker' }, face: { ...eyes, iris: ['#1f3a2c', '#3f7a5a', '#b9e29a'], shape: 'gentle', mouth: 'beam', blush: '#f4a08c' } },
    dress(head, parts) {
      clear(parts.cape, parts.torso, parts.tail)
      trousers(parts, '#6a7f9c', '#f2a6bd')
      shortSleeves(parts, '#ffe1d0', '#fff3e2', '#f2a6bd')
      parts.torso.add(turned([[.049, .48], [.061, .32]]), '#ffe1d0', {}, surface.skin)
      parts.torso.add(turned([[.06, .405], [.128, .372], [.164, .318], [.16, .22], [.156, .11], [.174, .01], [.19, -.1], [.17, -.11]], { smooth: 30, segments: 40, square: 2.2, depth: .9 }), '#fff3e2')
      parts.torso.add(turned([[.07, .43], [.1, .415], [.116, .385], [.1, .365]], { smooth: 14, segments: 30, depth: .92 }), '#f2a6bd')
      apron(parts, '#4f8f6a', '#f6e7a8', .012)
      for (let i = 0; i < 5; i++) head.add(ball(.062, .062, .03), '#ffffff', { at: [.43 + Math.cos(i * 1.257) * .07, .33 + Math.sin(i * 1.257) * .07, .41], turn: [0, .75, 0] })
      head.add(ball(.042, .042, .04), '#ffd35a', { at: [.45, .33, .43] })
    },
  },
  neighbor: {
    haircut: 'crop', fabric: 'honey',
    design: { ...girl, ...bare, stance: 'calm', socks: '#3b3242', accent: '#ffffff', fabricColors: ['#e0905a', '#ffd9a8'], hair: black,
      outfit: { top: 'hoodie', sleeve: 'knit', skirt: 'pleat', legs: 'tights', shoes: 'sneaker' }, face: { ...eyes, shape: 'round', mouth: 'soft' } },
    dress(_, parts) { trousers(parts, '#4a5578', '#ffffff') },
  },
  worker: {
    haircut: 'Kuro', fabric: 'onyx', cut: 'lace',
    design: { ...boy, ...bare, stance: 'aloof', accent: '#3d6fc2', skin: '#ffe0cc', hair: black, boy: { outfit: 'coat', trousers: '#2b2e42', boots: '#1d1a24' }, face: { ...eyes, shape: 'cool', lid: .16, brows: 'soft', mouth: 'line' } },
    dress(_, parts) {
      parts.weapon.add(ball(.05, .125, .19, 7, 20), fade('#8a5a3e', '#5b3626', .0, -.25), { at: [0, -.15, 0] })
      parts.weapon.add(lock([[0, -.04, -.07], [0, .028, -.05], [0, .03, .05], [0, -.04, .07]], [.012, .012], { flat: 1, sides: 7 }), '#3b2419')
      parts.weapon.add(ball(.054, .012, .02, 4, 10), gold, { at: [0, -.1, .0] }, surface.gem)
    },
  },
  student: {
    haircut: 'Mikan', fabric: 'night', cut: 'sailor',
    design: { ...designs.Hina, ...bare, stance: 'wave', socks: '#22243c', accent: '#e0435a', fabricColors: ['#2a3566', '#f7f4ff'], hair: black,
      outfit: { top: 'idol', sleeve: 'detached', skirt: 'pleat', legs: 'knee', shoes: 'mary' }, face: { ...eyes, mouth: 'beam' } },
  },
}

export function createPerson(name: Person) {
  const { haircut, design, fabric = 'night', cut = 'original', gait = {}, dress } = roles[name]
  const doll = assembleDoll(haircut, design, { ...presets.Hina, fabric, cut, attack: 'palm' }, dress)
  return { doll, stance: design.stance, gait, carries: name === 'worker' }
}
