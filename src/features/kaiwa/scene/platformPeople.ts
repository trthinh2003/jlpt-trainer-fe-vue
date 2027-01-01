import { Shape, TorusGeometry } from 'three'
import { buildEarlobes, buildHair } from '@/features/characters/doll/hairstyles'
import { chibiHead, complexion } from '@/features/characters/doll/head'
import { bow, gold } from '@/features/characters/doll/parts'
import { ball, fade, lock, plate, surface, turned, type Sculpt } from '@/shared/engine/sculpt'
import { box, rod } from './kit'
import { apron, bare, black, boy, brown, cap, clear, eyes, girl, glasses, shortSleeves, silver, trousers, type Parts, type Role } from './outfits'
import type { Person } from './people'

const white = '#fffcf5', navy = '#20375c', leather = '#69362c', skin = '#ffe0ca', half = Math.PI / 2
const weave = { segments: 24, square: 2.45, depth: .85 }

function jacket(parts: Parts, cloth: string, lapel: string, tie: string, fitted = false) {
  const { torso } = parts, w = fitted ? .174 : .199
  clear(torso, parts.tail, parts.cape, parts.armR, parts.armL, parts.foreR, parts.foreL)
  trousers(parts, cloth, '#302439')
  torso.add(turned([[.052, .48], [.063, .33]]), skin, {}, surface.skin)
  torso.add(turned([[.071, .411], [w - .037, .373], [w, .311], [w - .012, .135], [w + .006, -.039], [w + .009, -.095], [.128, -.106]], weave), cloth)
  const shirt = new Shape().moveTo(-.089, .369).lineTo(.089, .369).lineTo(0, .115).closePath()
  torso.add(plate(shirt, .01, 0), white, { at: [0, 0, w * .85] })
  if (tie) {
    const silk = new Shape().moveTo(0, .115).lineTo(-.029, .175).lineTo(-.014, .31).lineTo(.014, .31).lineTo(.029, .175).closePath()
    torso.add(plate(silk, .008, .002), tie, { at: [0, 0, w * .85 + .009] })
    torso.add(ball(.033, .029, .013, 3, 10), tie, { at: [0, .326, w * .85 + .01] })
  }
  for (const s of [-1, 1]) {
    const fold = new Shape().moveTo(0, .079).lineTo(s * .136, .266).lineTo(s * .095, .282)
      .lineTo(s * .134, .303).lineTo(s * .088, .377).lineTo(s * .066, .373).closePath()
    torso.add(plate(fold, .013, .002), lapel, { at: [0, 0, w * .85 + .013], turn: [0, s * .15, 0] })
    torso.add(box(.084, .015, .012), lapel, { at: [s * w * .61, .01, .74 * w], turn: [0, s * .62, s * .12] })
    const arm = s < 0 ? parts.armR : parts.armL, fore = s < 0 ? parts.foreR : parts.foreL
    arm.add(turned([[0, .064], [.055, .045], [.069, .01], [.063, -.11], [.06, -.187], [.036, -.215], [0, -.233]], { segments: 18 }), cloth)
    fore.add(turned([[0, .051], [.06, .008], [.059, -.038], [.053, -.129], [.036, -.137]], { segments: 18 }), cloth)
    fore.add(turned([[.047, -.124], [.046, -.149], [.026, -.154]], { segments: 16 }), white)
  }
  for (const y of [.073, -.017]) torso.add(ball(.012, .012, .008, 2, 8), gold, { at: [0, y, w * .85 + .016] }, surface.gem)
}

function colleague(_: Sculpt, parts: Parts) {
  jacket(parts, navy, '#385079', '#c3324e')
  const watch = parts.foreL
  watch.add(rod(.055, .036, 16), '#281e31', { at: [0, -.121, 0] })
  watch.add(rod(.039, .02, 18), gold, { at: [0, -.121, .052], turn: [half, 0, 0] })
  watch.add(rod(.032, .01, 18), white, { at: [0, -.121, .061], turn: [half, 0, 0] })
  for (const s of [-1, 1]) watch.add(box(.004, .023, .005), navy, { at: [.008 * s, -.116, .067], turn: [0, 0, -s * .91] })
  const { torso } = parts
  torso.add(lock([[.126, .29, -.139], [.132, .378, -.016], [.135, .335, .126], [.079, .236, .196], [-.099, .094, .187], [-.196, .02, .092], [-.274, -.021, -.074]], [.022, .02], { around: [0, .2, 0], flat: .42 }), leather)
  torso.add(lock([[.133, .343, -.092], [.08, .226, -.179], [-.163, .039, -.191], [-.266, -.029, -.228]], [.022, .02], { flat: .5 }), leather)
  torso.add(ball(.077, .139, .203, 7, 14), '#502c2d', { at: [-.276, -.14, -.124] })
  torso.add(ball(.025, .087, .207, 6, 12), '#9b563c', { at: [-.34, -.083, -.124] })
  torso.add(box(.022, .043, .074), gold, { at: [-.365, -.147, -.124] })
}

function manager(head: Sculpt, parts: Parts) {
  jacket(parts, '#533652', '#895478', '', true)
  bow(parts.torso, [0, .303, .177], [0, 0, -.25], .065, '#f4856e')
  for (const s of [-1, 1]) head.add(ball(.028, .038, .025, 2, 10), gold, { at: [s * .48, -.272, .255] }, surface.gem)
  head.add(ball(.21, .186, .207, 2.5, 16), black.base, { at: [.03, -.215, -.485] }, surface.hair)
  head.add(new TorusGeometry(.174, .017, 7, 24), gold, { at: [.03, -.201, -.547], turn: [.32, 0, 0] })
  const phone = parts.handR
  phone.add(ball(.083, .034, .007, 9, 16), '#c68570', { at: [.029, -.0835, -.0415] })
  phone.add(ball(.08, .031, .003, 9, 14), '#283551', { at: [.029, -.0835, -.048] })
  phone.add(box(.141, .054, .002), '#9de4ee', { at: [.029, -.0835, -.051] })
  for (let i = 0; i < 3; i++) phone.add(box(.019, .035, .003), i % 2 ? '#48b993' : white, { at: [.076 - i * .031, -.079 - i % 2 * .01, -.053] })
  for (const x of [.074, .096]) phone.add(rod(.009, .006), navy, { at: [x, -.101, -.034], turn: [half, 0, 0] })
}

function conductor(head: Sculpt, parts: Parts) {
  // The rig uses the skin swatch for both hands. Keep it white for the gloves.
  clear(head, parts.mane)
  head.add(chibiHead().head, complexion(skin), {}, surface.skin)
  buildEarlobes(head, skin)
  buildHair('crop', guard.design, { ...parts, head })
  cap(head, '#164954', '#19263a', white)
  head.add(turned([[.62, .498], [.656, .39], [.653, .266], [.63, .228]], { segments: 40, depth: 1.03 }), '#152641', { turn: [-.1, 0, 0] })
  head.add(turned([[.653, .29], [.655, .274]], { segments: 40, depth: 1.033 }), gold, { turn: [-.1, 0, 0] })
  jacket(parts, '#14364b', '#225665', '#2ba7a0')
  for (const fore of [parts.foreL, parts.foreR]) {
    for (const y of [-.088, -.108]) fore.add(rod(.057, .009, 16), gold, { at: [0, y, 0] })
    fore.add(rod(.042, .032, 16), white, { at: [0, -.153, 0] })
  }
  parts.armL.add(rod(.071, .076, 18), '#ee493b', { at: [0, -.069, 0] })
  parts.torso.add(box(.078, .037, .012), white, { at: [.127, .218, .158], turn: [0, .39, 0] })
  parts.torso.add(lock([[-.103, .314, .173], [-.144, .153, .149], [-.101, .091, .157], [-.064, .188, .186]], [.006, .006], { flat: 1, sides: 6 }), gold)
  parts.torso.add(rod(.024, .043), '#ccdae5', { at: [-.064, .186, .191], turn: [0, 0, half] })
  parts.torso.add(box(.029, .05, .022), '#a7b5c6', { at: [-.064, .154, .19] })
}

function vendor(head: Sculpt, parts: Parts) {
  clear(parts.torso, parts.cape, parts.tail)
  trousers(parts, '#493651', '#973939')
  shortSleeves(parts, skin, white, '#b83b42')
  parts.torso.add(turned([[.05, .49], [.066, .31]]), skin, {}, surface.skin)
  parts.torso.add(turned([[.068, .41], [.16, .35], [.17, .27], [.16, .09], [.185, -.07]], weave), white)
  apron(parts, '#bc303c', '#ffc754', .017)
  parts.torso.add(box(.094, .04, .018), white, { at: [.056, .241, .168], turn: [0, .25, 0] })
  head.add(turned([[0, .736], [.345, .697], [.581, .513], [.65, .298], [.65, .232], [.529, .204]], { segments: 38, depth: 1.055 }), fade('#fffce5', '#fbb87b', .49, .17), { turn: [-.108, 0, 0] })
  head.add(turned([[.651, .32], [.66, .253]], { segments: 36, depth: 1.061 }), '#c73244', { turn: [-.108, 0, 0] })
  bow(head, [.512, .267, .389], [0, .98, .28], .123, '#da354a')
}

function elder(head: Sculpt, parts: Parts) {
  jacket(parts, '#925f43', '#c38957', '#587767')
  trousers(parts, '#4d5062', '#58342a')
  glasses(head, '#674643')
  const turn: [number, number, number] = [-.1, 0, -.065]
  head.add(turned([[0, .686], [.37, .761], [.532, .701], [.598, .39], [.637, .316], [.79, .295], [.785, .257], [.562, .245]], { segments: 40, smooth: 24, depth: 1.04 }), '#80604a', { turn })
  head.add(turned([[.592, .475], [.618, .366], [.637, .326]], { segments: 36, depth: 1.047 }), '#42333c', { turn })
  const bag = parts.handR, shell = '#277477'
  bag.add(rod(.007, .16, 10), '#382f40', { at: [0, -.087, -.031], turn: [0, 0, half] })
  for (const s of [-1, 1]) {
    bag.add(rod(.011, .216), '#a5b0c2', { at: [s * .074, -.19, -.031] })
    for (const k of [-1, 1]) bag.add(rod(.031, .036), '#342e41', { at: [s * .122, -.728, -.031 + k * .067], turn: [half, 0, 0] })
  }
  bag.add(ball(.178, .223, .092, 7, 16), shell, { at: [0, -.49, -.031] })
  for (const s of [-1, 1]) {
    bag.add(box(.032, .426, .201), leather, { at: [s * .091, -.49, -.031] })
    bag.add(box(.038, .048, .21), gold, { at: [s * .091, -.395, -.031] })
  }
  bag.add(box(.072, .094, .013), white, { at: [.035, -.372, .064], turn: [0, 0, .22] })
}

const man: Role = { haircut: 'Kuro', design: { ...boy, ...bare, hair: black, face: { ...eyes, shape: 'cool', mouth: 'smile' } } }
const woman: Role = { haircut: 'bob', design: { ...girl, ...bare, hair: black, face: { ...eyes, mouth: 'smile' } } }
const guard: Role = { ...man, haircut: 'crop', design: { ...man.design, skin: '#ffffff', face: { ...eyes, shape: 'cool', brows: 'level', mouth: 'smile' } }, dress: conductor }
type Commuter = Extract<Person, 'tanaka' | 'boss' | 'guard' | 'kiosk' | 'grandpa'>

export const platformRoles: Record<Commuter, Role> = {
  tanaka: { ...man, dress: colleague },
  kiosk: { haircut: 'crop', design: { ...woman.design, hair: brown, face: { ...eyes, shape: 'gentle', mouth: 'beam', blush: '#ff9879' } }, dress: vendor },
  guard,
  boss: { ...woman, design: { ...woman.design, face: { ...eyes, shape: 'cool', mouth: 'smile', iris: ['#271737', '#633869', '#ce86b4'] } }, dress: manager },
  grandpa: { haircut: 'crop', design: { ...man.design, hair: silver, face: { ...eyes, shape: 'gentle', lid: .22, brows: 'soft', brow: '#938587', mouth: 'smile' } }, dress: elder },
}
