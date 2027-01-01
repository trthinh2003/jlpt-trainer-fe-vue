import { ShapeGeometry, TorusGeometry } from 'three'
import { buildEarlobes } from '@/features/characters/doll/hairstyles'
import { chibiHead, complexion } from '@/features/characters/doll/head'
import { bow, drape, gold } from '@/features/characters/doll/parts'
import { ball, fade, lock, surface, turned, type Sculpt } from '@/shared/engine/sculpt'
import { happi, yukata } from './festivalClothes'
import { box, rod } from './kit'
import { bare, black, boy, brown, clear, eyes, girl, silver, trousers, type Parts, type Role } from './outfits'
import type { Person } from './people'
import { mapleLeaf } from './templeAutumn'

const ivory = '#fff4dc', indigo = '#214473', charcoal = '#201d2d', skin = '#ffe1d0', half = Math.PI / 2
const weave = { segments: 24, square: 2.4, depth: .86 }

function sleeves(parts: Parts, cloth: string, hem: string, r: number) {
  for (const s of ['L', 'R'] as const) {
    const arm = parts[`arm${s}`], fore = parts[`fore${s}`]
    clear(arm, fore)
    arm.add(turned([[0, r], [r, .013], [r, -.122], [.91 * r, -.187], [0, -.244]], { segments: 18, smooth: 12 }), cloth)
    fore.add(turned([[0, .053], [r * .92, .012], [r, -.081], [r, -.119], [.036, -.129]], { segments: 18 }), cloth)
    fore.add(turned([[r, -.11], [r, -.135], [.03, -.15]], { segments: 18 }), hem)
  }
}

function tea(head: Sculpt, parts: Parts) {
  const cloth = '#276d69', plum = '#912840'
  yukata(parts, cloth, '#173d48', plum, [])
  sleeves(parts, cloth, '#a2d2a1', .081)
  head.add(turned([[0, .748], [.37, .689], [.606, .469], [.662, .29], [.627, .244]], { segments: 40, depth: 1.05 }), fade(ivory, '#e9b780', .61, .23), { turn: [-.126, 0, 0] })
  head.add(turned([[.65, .33], [.667, .258]], { segments: 40, depth: 1.056 }), plum, { turn: [-.126, 0, 0] })
  bow(head, [-.58, .195, -.236], [0, -1.83, .6], .154, plum)
  const { skirt, torso } = parts
  skirt.add(drape([[.194, .059], [.222, -.11], [.243, -.46]], .358, .014, true).rotateY(Math.PI), ivory)
  skirt.add(drape([[.245, -.39], [.247, -.413]], .358, .014, true).rotateY(Math.PI), plum)
  torso.add(turned([[.189, .115], [.197, .039]], weave), ivory)
  torso.add(box(.472, .024, .248), '#612630', { at: [0, .062, .34] })
  for (const s of [-1, 1]) {
    torso.add(box(.473, .028, .013), plum, { at: [0, .081, .34 + .12 * s] })
    torso.add(rod(.006, .153, 8), gold, { at: [.158 * s, .122, .337], turn: [0, 0, half] })
    for (const x of [.087, .229]) torso.add(rod(.008, .052, 8), gold, { at: [x * s, .098, .337] })
  }
  torso.add(rod(.084, .01, 20), charcoal, { at: [0, .079, .342] })
  torso.add(turned([[.067, .202], [.064, .13], [.043, .087], [.036, .083]], { segments: 20 }), ivory, { at: [0, 0, .342] })
  torso.add(rod(.066, .016, 20), '#468f9b', { at: [0, .162, .342] })
  torso.add(rod(.062, .009, 20), '#889933', { at: [0, .196, .342] })
}

function photographer(head: Sculpt, parts: Parts) {
  const ochre = '#d78643', wine = '#a31e40'
  clear(parts.torso, parts.tail, parts.cape)
  trousers(parts, '#443453', '#562c37')
  sleeves(parts, ochre, '#76402e', .073)
  head.add(turned([[0, .714], [.35, .725], [.589, .569], [.697, .425], [.665, .339], [.582, .306]], { segments: 40, smooth: 22, depth: 1.04 }), fade('#db364a', wine, .74, .34), { turn: [-.1, 0, -.12] })
  head.add(ball(.064, .055, .062), wine, { at: [.097, .739, -.073] })
  head.add(new TorusGeometry(.061, .011, 6, 20), gold, { at: [-.49, .441, .473], turn: [-.24, -.73, 0] })
  const { torso, handR } = parts
  torso.add(turned([[.056, .46], [.063, .28]]), skin, {}, surface.skin)
  torso.add(turned([[.08, .407], [.164, .345], [.181, .263], [.176, .086], [.209, -.099], [.259, -.378], [.23, -.394]], weave), ochre)
  for (const s of [-1, 1]) {
    torso.add(lock([[s * .13, .352, .055], [s * .112, .263, .145], [s * .021, .092, .162]], [.043, .057, .016], { around: [0, .28, 0] }), '#ffbf6d')
    for (const y of [.037, -.081, -.199]) torso.add(ball(.015, .016, .009, 2, 10), '#642635', { at: [.059 * s, y, .159 - y * .171] })
    torso.add(box(.094, .026, .024), '#ad593e', { at: [s * .157, -.16, .157], turn: [0, s * .59, s * .22] })
  }
  torso.add(turned([[.122, .429], [.194, .369], [.195, .289], [.141, .267]], weave), wine)
  torso.add(lock([[.09, .32, .162], [.142, .179, .183], [.138, -.063, .221]], [.052, .044], { flat: .34 }), wine)
  for (const y of [-.026, .002]) torso.add(box(.075, .009, .009), '#ffb165', { at: [.138, y, .229] })

  const camera = (shape: ReturnType<typeof ball>, ink: string) =>
    handR.add(shape.translate(.158, 0, .083).rotateX(half).rotateY(half), ink)
  camera(ball(.104, .071, .053, 7, 18), charcoal)
  camera(box(.212, .024, .108).translate(0, .059, 0), '#c9c1be')
  camera(box(.066, .026, .061).translate(0, .082, 0), charcoal)
  for (const s of [-1, 1]) {
    camera(rod(.006, .128, 8).translate(s * .129, 0, 0), '#544152')
    for (const y of [-.061, .061]) camera(box(.04, .013, .022).translate(.116 * s, y, 0), charcoal)
  }
  for (const [r, z, dye] of [[.065, .072, '#544b57'], [.058, .096, charcoal], [.049, .114, '#63b3c2'], [.037, .118, '#1b2140']] as const)
    camera(rod(r, .041, 20).rotateX(half).translate(0, 0, z), dye)
  camera(ball(.011).translate(-.017, .016, .14), ivory)
  camera(lock([[-.086, 0, .051], [-.126, -.17, .037], [0, -.328, .012], [.126, -.17, .037], [.086, 0, .051]], [.009, .013, .009], { flat: .75 }), '#53202c')
}

function child(_: Sculpt, parts: Parts) {
  const yellow = '#ffbf37', denim = '#276891'
  clear(parts.torso, parts.cape, parts.tail)
  trousers(parts, denim, '#c7372a')
  sleeves(parts, yellow, ivory, .07)
  const { torso } = parts
  torso.add(turned([[.056, .46], [.11, .388], [.159, .338], [.176, .174], [.19, .009], [.15, -.042]], weave), yellow)
  torso.add(turned([[.091, .413], [.133, .37]], weave), ivory)
  torso.add(ball(.12, .104, .028, 6, 16), denim, { at: [0, .073, .148] })
  torso.add(new ShapeGeometry(mapleLeaf()).scale(.075, .075, 1), '#ff793a', { at: [0, .069, .18], turn: [0, 0, -.26] })
  torso.add(ball(.171, .193, .098, 4, 18), '#b33225', { at: [0, .178, -.206] })
  torso.add(ball(.139, .082, .042, 4, 14), '#ff8143', { at: [0, .129, -.299] })
  for (const s of [-1, 1]) {
    torso.add(lock([[s * .11, .16, -.213], [s * .162, .35, -.061], [s * .16, .326, .086], [s * .123, .136, .139]], [.023, .024], { around: [0, .19, 0] }), '#cb392a')
    torso.add(box(.039, .184, .022), denim, { at: [.089 * s, .231, .141], turn: [.13, 0, -.125 * s] })
    torso.add(ball(.014, .014, .012, 2, 8), gold, { at: [.082 * s, .155, .168] })
    const leg = s > 0 ? parts.legL : parts.legR, shin = s > 0 ? parts.shinL : parts.shinR
    clear(leg, shin)
    leg.add(turned([[0, .06], [.099, 0], [.104, -.224], [.077, -.24]], { segments: 16 }), denim)
    leg.add(rod(.105, .04, 16), '#6ba4b4', { at: [0, -.219, 0] })
    leg.add(rod(.061, .164, 16), skin, { at: [0, -.304, 0] }, surface.skin)
    shin.add(rod(.067, .323, 16), ivory, { at: [0, -.145, 0] })
    shin.add(rod(.069, .031, 16), yellow, { at: [0, -.024, 0] })
    shin.add(ball(.08, .061, .126, 2.6, 20), '#c7372a', { at: [0, -.326, .04] })
    shin.add(ball(.084, .018, .13, 2.8, 20), ivory, { at: [0, -.368, .04] })
    for (const z of [.07, .1]) shin.add(ball(.036, .008, .01, 3, 10), ivory, { at: [0, -.278 - (z - .07) * .5, z], turn: [.45, 0, 0] })
  }
}

function gardener(head: Sculpt, parts: Parts) {
  happi(parts, indigo, '#56859c')
  parts.torso.add(turned([[.204, .026], [.229, -.088], [.219, -.131]], weave), indigo)
  sleeves(parts, indigo, '#678ba2', .087)
  head.add(turned([[.629, .325], [.658, .278], [.654, .178], [.612, .169]], { depth: 1.046, segments: 40 }), ivory, { turn: [-.083, 0, 0] })
  bow(head, [.593, .196, -.226], [0, 1.93, -.68], .119, ivory)
  const broom = parts.handR
  broom.add(rod(.008, 1.15), '#b27832', { at: [-.39, -.0867, -.031], turn: [0, 0, half] })
  for (let i = 0; i < 21; i++) {
    const u = i / 10 - 1, v = (i % 3 - 1) * .018
    broom.add(lock([[-.784, -.0867, -.031], [-.947, -.0867 + .038 * u, -.031 + v], [-1.175, -.0867 + .159 * u, -.031 + v * 2]], [.009, .014, .006], { sides: 5, steps: 5, flat: 1 }), ['#bd782b', '#e1ad48', '#945725'][i % 3])
  }
  for (const x of [-.841, -.898, -.978]) broom.add(ball(.018, x < -.95 ? .079 : .051, .04, 2.7, 12), '#48262d', { at: [x, -.0867, -.031] })
}

function monk(head: Sculpt, parts: Parts) {
  const robe = '#6a5046'
  clear(head, parts.mane)
  head.add(chibiHead().head, complexion(skin), {}, surface.skin)
  buildEarlobes(head, skin)
  yukata(parts, robe, '#b39373', charcoal, [], true)
  sleeves(parts, robe, '#90725a', .109)
  clear(parts.skirt)
  parts.skirt.add(turned([[.192, .051], [.214, -.07], [.26, -.564], [.25, -.592]], { segments: 52, depth: .91, pleats: 13, pleat: .034 }), fade(robe, '#473838', 0, -.6))
  for (const foot of [parts.shinL, parts.shinR]) {
    clear(foot)
    foot.add(rod(.053, .233, 16), ivory, { at: [0, -.207, 0] })
    foot.add(ball(.07, .045, .117, 2.5, 16), ivory, { at: [0, -.314, .036] })
    foot.add(ball(.079, .021, .131, 3, 16), '#d6a55d', { at: [0, -.365, .04] })
    for (const s of [-1, 1]) foot.add(lock([[0, -.316, .14], [s * .041, -.282, .066], [s * .075, -.348, 0]], [.015, .014], { flat: 1 }), '#8a5831')
  }
}

type Visitor = Extract<Person, 'keeper' | 'tea' | 'kid' | 'camera' | 'monk'>
export const templeRoles: Record<Visitor, Role> = {
  tea: { haircut: 'crop', design: { ...girl, ...bare, hair: black, face: { ...eyes, shape: 'gentle', mouth: 'smile', blush: '#ff927a' } }, dress: tea },
  camera: { haircut: 'bob', design: { ...girl, ...bare, hair: brown, face: { ...eyes, iris: ['#192331', '#267365', '#9dd480'], mouth: 'beam' } }, dress: photographer },
  kid: { haircut: 'crop', design: { ...girl, ...bare, hair: brown, face: { ...eyes, shape: 'round', brows: 'soft', mouth: 'soft', blush: '#ff845d' } }, dress: child },
  keeper: { haircut: 'crop', design: { ...boy, ...bare, skin, hair: silver, face: { ...eyes, shape: 'gentle', lid: .24, brows: 'soft', brow: '#827579', mouth: 'smile' } }, dress: gardener },
  monk: { haircut: 'crop', design: { ...boy, ...bare, skin, hair: black, face: { ...eyes, shape: 'gentle', lid: .3, brows: 'level', mouth: 'smile' } }, dress: monk },
}
