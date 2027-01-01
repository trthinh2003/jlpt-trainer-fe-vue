import { BoxGeometry, CylinderGeometry } from 'three'
import type { Motif } from '@/shared/engine/effects'
import { cloud, ridge, scatter } from '@/shared/engine/scenery'
import { ball, fade, heart, lock, plate, Sculpt, star, turned, type P3 } from '@/shared/engine/sculpt'
import { cornerShop, familyHouse, farmhouse, noodleShop, pagoda, powerPole, townhouse } from '@/shared/engine/houses'
import { bamboo, broadleaf, cedar, hedge, paddy, palm, pine, sheaf, sunflowers, zelkova } from '@/shared/engine/plants'
import type { Ground } from './road'
import type { TrackName } from './trackNames'

export interface Slot { kind: string; at: number; side: number; scale: number; turn: number }
export interface Track {
  ground: Ground
  sky: { top: string; middle: string; sun: string; glow: string; sunAt: P3; sunSize: number; stars: number }
  tint: string
  drift: { motif: Motif; colors: string[] }
  kinds: Record<string, () => Sculpt>
  slots: Slot[]
  backdrop: (art: Sculpt) => void
}

/** The scenery repeats after this distance. */
export const lap = 240
const red = '#e8505b'

function torii(wide: number, high: number, post: string, cap: string) {
  const art = new Sculpt()
  for (const side of [-1, 1]) {
    art.add(new CylinderGeometry(.24, .3, high, 16), post, { at: [side * wide / 2, high / 2, 0], turn: [0, 0, side * .02] })
    art.add(new CylinderGeometry(.38, .42, .5, 16), cap, { at: [side * wide / 2, .25, 0] })
  }
  art.add(new BoxGeometry(wide + 1.3, .3, .36), post, { at: [0, high - 1, 0] })
  art.add(lock([[-wide / 2 - 1.2, high + .42, 0], [-wide / 4, high + .1, 0], [0, high + .06, 0], [wide / 4, high + .1, 0], [wide / 2 + 1.2, high + .42, 0]], [.3, .27, .27, .3], { flat: 1.1, steps: 18, sides: 4 }), post)
  art.add(lock([[-wide / 2 - 1.4, high + .78, 0], [-wide / 4, high + .42, 0], [0, high + .38, 0], [wide / 4, high + .42, 0], [wide / 2 + 1.4, high + .78, 0]], [.22, .2, .2, .22], { flat: 1.9, steps: 18, sides: 4 }), cap)
  art.add(new BoxGeometry(.8, .95, .16), cap, { at: [0, high - .42, .12] })
  art.add(new BoxGeometry(.58, .72, .1), '#ffd873', { at: [0, high - .42, .2] })
  return art
}

function stoneLantern(light: string) {
  const art = new Sculpt()
  const stone = fade('#d8d3df', '#9a92ab', 1.6, 0)
  art.add(turned([[0, .24], [.38, .2], [.42, 0]], { segments: 6 }), stone)
  art.add(new CylinderGeometry(.13, .18, .8, 10), stone, { at: [0, .6, 0] })
  art.add(turned([[0, .12], [.36, .06], [.26, -.06], [0, -.08]], { segments: 6 }), stone, { at: [0, 1.04, 0] })
  art.add(ball(.23, .2, .23, 4, 14), light, { at: [0, 1.28, 0] })
  art.add(turned([[0, .44], [.1, .3], [.5, .02], [.44, -.05], [0, -.05]], { segments: 6 }), stone, { at: [0, 1.5, 0] })
  return art
}

function flag(cloth: string, mark: string) {
  const art = new Sculpt()
  art.add(new CylinderGeometry(.04, .05, 3.6, 8), '#f4ead8', { at: [0, 1.8, 0] })
  art.add(new BoxGeometry(.8, .05, .05), '#f4ead8', { at: [.38, 3.5, 0] })
  art.add(ball(.42, 1.25, .035, 7, 16), cloth, { at: [.44, 2.2, 0] })
  for (const [i, y] of [2.95, 2.2, 1.45].entries()) art.add(plate(i === 1 ? heart(.13) : star(.2), .03, .01), mark, { at: [.44, y, .05] })
  return art
}

const lamps = ['#ff6f87', '#ffd36b', '#7de0c8', '#b79cff', '#ff9c5b']
/** Paper lanterns on a string across the road. */
function festoon(post: string) {
  const art = new Sculpt()
  for (const side of [-1, 1]) {
    art.add(new CylinderGeometry(.13, .17, 6.4, 12), post, { at: [side * 7.2, 3.2, 0] })
    art.add(ball(.24), '#ffd36b', { at: [side * 7.2, 6.5, 0] })
  }
  const sag = (x: number) => 5 + (x / 7.2) ** 2 * 1.2
  art.add(lock([-7.2, -3.6, 0, 3.6, 7.2].map((x): P3 => [x, sag(x), 0]), [.03, .03], { flat: 1, steps: 16, sides: 5 }), '#4b3b5e')
  for (let i = -6; i <= 6; i++) {
    const x = i * 1.08
    const color = lamps[(i + 10) % lamps.length]
    art.add(ball(.32, .38, .32, 2.5, 14), fade('#fffbe0', color, .3, -.35), { at: [x, sag(x) - .46, 0] })
    art.add(ball(.15, .05, .15, 3, 10), '#4b3b5e', { at: [x, sag(x) - .1, 0] })
  }
  return art
}

function machine(color: string) {
  const art = new Sculpt()
  art.add(ball(.72, 1.15, .45, 7, 24), color, { at: [0, 1.15, 0] })
  art.add(ball(.6, .62, .06, 8, 18), '#eafcff', { at: [0, 1.52, .43] })
  for (let i = 0; i < 9; i++) art.add(new CylinderGeometry(.075, .075, .24, 8), lamps[(i * 2) % 5], { at: [(i % 3 - 1) * .34, 1.85 - Math.floor(i / 3) * .34, .5] })
  art.add(ball(.5, .13, .05, 6, 14), '#3b3450', { at: [0, .55, .44] })
  return art
}

function building(seed: number, wall: [string, string], glass: string[]) {
  const art = new Sculpt()
  const random = scatter(seed)
  const wide = 5.2 + random() * 2, high = 9 + random() * 9, deep = 5
  art.add(new BoxGeometry(wide, high, deep), fade(wall[0], wall[1], high, 0), { at: [0, high / 2, 0] })
  art.add(new BoxGeometry(wide + .4, .4, deep + .4), wall[0], { at: [0, high, 0] })
  for (let y = 2.6; y < high - 1; y += 1.7) for (let x = -wide / 2 + .9; x < wide / 2 - .5; x += 1.15) {
    if (random() < .28) continue
    art.add(new BoxGeometry(.7, .95, .08), glass[Math.floor(random() * glass.length)], { at: [x, y, deep / 2 + .02] })
  }
  for (const side of [-1, 1]) for (let y = 2.6; y < high - 1; y += 1.7) for (let z = -1.7; z < 2.2; z += 1.2) {
    if (random() < .45) continue
    art.add(new BoxGeometry(.08, .95, .7), glass[Math.floor(random() * glass.length)], { at: [side * (wide / 2 + .02), y, z] })
  }
  // A shop front with a striped awning.
  art.add(new BoxGeometry(wide * .8, 1.3, .1), '#fff0c4', { at: [0, .75, deep / 2 + .02] })
  for (let i = 0; i < 7; i++) art.add(new BoxGeometry(wide * .82 / 7, .12, .9), i % 2 ? '#fff6ea' : lamps[seed % 5], { at: [(i - 3) * wide * .82 / 7, 1.68, deep / 2 + .4], turn: [.35, 0, 0] })
  return art
}

function lampPost(color: string, light: string) {
  const art = new Sculpt()
  art.add(lock([[0, 0, 0], [0, 2.6, 0], [0, 4.4, 0], [.5, 5, 0], [1.3, 5.05, 0]], [.12, .08, .07, .06, .05], { flat: 1, steps: 16, sides: 8 }), color)
  art.add(ball(.32, .2, .32, 2.4, 14), light, { at: [1.35, 4.92, 0] })
  return art
}

function fence(rail: string) {
  const art = new Sculpt()
  for (let i = 0; i < 4; i++) art.add(ball(.09, .45, .09, 4, 10), '#fffaf0', { at: [0, .42, i * 1.5 - 2.25] })
  for (const y of [.38, .7]) art.add(new BoxGeometry(.07, .1, 6), rail, { at: [0, y, 0] })
  return art
}

function boat() {
  const art = new Sculpt()
  art.add(ball(1.3, .34, .5, 3, 22), fade('#ffffff', '#ff7e8c', .1, -.2), { at: [0, .1, 0] })
  art.add(new CylinderGeometry(.05, .05, 3, 8), '#a5784f', { at: [0, 1.7, 0] })
  art.add(lock([[.1, 3.1, 0], [.45, 1.9, 0], [.6, .75, 0]], [.02, .4, .62], { flat: .1, steps: 10 }), '#fffdf4')
  art.add(lock([[-.1, 2.6, 0], [-.35, 1.7, 0], [-.5, .8, 0]], [.02, .26, .42], { flat: .1, steps: 10 }), '#ffd0dc')
  return art
}

function scarecrow() {
  const art = new Sculpt()
  art.add(new CylinderGeometry(.05, .06, 2, 8), '#9a6a43', { at: [0, 1, 0] })
  art.add(new BoxGeometry(1.7, .08, .08), '#9a6a43', { at: [0, 1.35, 0] })
  art.add(turned([[.14, .55], [.5, .05], [.55, -.4], [0, -.4]], { segments: 14, depth: .5 }), '#5d7fc4', { at: [0, 1.1, 0] })
  art.add(ball(.3, .3, .26), '#fff0d6', { at: [0, 1.9, 0] })
  for (const side of [-1, 1]) art.add(ball(.035, .05, .02), '#33264a', { at: [side * .1, 1.93, .255] })
  art.add(turned([[0, .34], [.16, .2], [.55, 0], [0, -.02]], { segments: 18 }), '#e7bd68', { at: [0, 2.12, 0] })
  return art
}

/** A snow-capped mountain between two soft hills, far behind the road. */
function fuji(art: Sculpt, base: [string, string], snow: string, hills: [string, string], x: number) {
  const z = -205
  art.add(ridge([[-58, 0], [-34, 13], [-17, 29], [-7, 40], [7, 40], [17, 29], [34, 13], [58, 0]]), fade(base[0], base[1], 40, 0), { at: [x, -2, z] })
  art.add(ridge([[-17, 29.5], [-7, 40.6], [7, 40.6], [17, 29.5], [12.5, 31.5], [9, 27.5], [5, 31.5], [1, 26.5], [-4, 31.5], [-8, 27.5], [-12.5, 32]]), snow, { at: [x, -2, z + .8] })
  for (let i = 0; i < 9; i++) {
    const at = -200 + i * 50, high = 8 + 7 * Math.abs(Math.sin(i * 2.3))
    art.add(ball(44, high, 10, 2, 20), fade(hills[0], hills[1], high, 0), { at: [at, -2, z + 14 + i % 3 * 3] })
  }
}

/** Fronts that look at the road. Everything else looks at the driver. */
const fronts = /^(tower|machine|house|shop|farm|pagoda)/
const facing = (kind: string, side: number) => fronts.test(kind) ? -Math.sign(side) * Math.PI / 2 : kind === 'post' && side > 0 ? Math.PI : 0

type Row = [kind: string, every: number, side: number, spread: number, size?: number, offset?: number]
/** Even rows with a little disorder. A negative side is the left of the road. */
function plant(rows: Row[], seed: number): Slot[] {
  const random = scatter(seed)
  return rows.flatMap(([kind, every, side, spread, size = 1, offset = 0]) => Array.from({ length: Math.floor(lap / every) }, (_, i): Slot => ({
    kind, at: (offset + i * every + (spread ? random() * every * .35 : 0)) % lap, side: side + Math.sign(side) * random() * spread,
    scale: size * (spread ? .85 + random() * .35 : 1), turn: facing(kind, side) + (spread && !fronts.test(kind) ? random() * .9 - .45 : 0),
  })))
}

export const tracks: Record<TrackName, () => Track> = {
  satoyama: () => ({
    ground: {
      road: '#88859f', road2: '#7d7a95', line: '#fffdf6', curb: '#fff6e4', curb2: '#6fc7a0',
      left: ['#9fda74', '#8ecf68'], right: ['#a6de78', '#93d26b'], haze: '#dcf3ee', glow: 0,
    },
    sky: { top: '#3f9fee', middle: '#a3dcf8', sun: '#fffbe6', glow: '#fff3c9', sunAt: [-.4, .55, -1], sunSize: .045, stars: 0 },
    tint: '#9f9ac8',
    drift: { motif: 'leaf', colors: ['#a8dc6a', '#7cc95f', '#fff2a8'] },
    kinds: {
      camphor: () => broadleaf([['#c4ec7a', '#3f9150'], ['#a5de6c', '#348650']], 21), zelkova: () => zelkova([['#cdf08a', '#5aa850'], ['#b2e474', '#4a9a4e']], 14),
      cedar: () => cedar(['#7fc36a', '#2f7752'], 9), pine: () => pine(['#8ccb70', '#2f7d5b'], 5), bamboo: () => bamboo(12),
      bush: () => hedge(['#aee27a', '#4a9f55'], 3, '#8fa8ff'), sunflowers: () => sunflowers(6), paddy: () => paddy(4), scarecrow, pole: () => powerPole(30),
      house: () => townhouse(), houseRed: () => townhouse('#b0604f', '#fff6e6', '#6b4334'), farm: () => farmhouse(3), houseWhite: () => familyHouse(), houseMint: () => familyHouse(['#eafaf0', '#c5e6d4'], '#5fae9a', '#8a5f56'),
      shop: cornerShop, shopNoodle: noodleShop, pagoda: () => pagoda(3), torii: () => torii(14.4, 7.2, red, '#3f3557'), lamp: () => stoneLantern('#ffe9a3'), machine: () => machine('#ff5f7f'),
    },
    slots: plant([['house', 120, 14.8, .4, 1, 14], ['farm', 120, 15.4, .4, 1, 37], ['houseWhite', 120, 14.8, .4, 1, 60], ['shop', 120, 15, 0, 1, 84], ['houseRed', 120, 14.8, .4, 1, 106],
      ['farm', 120, -16.5, .4, 1, 26], ['houseMint', 120, -14.8, .4, 1, 98], ['shopNoodle', 120, -13.6, 0, 1, 74], ['paddy', 40, -14.5, 0, 1, 8], ['paddy', 60, -26, 2, 1.1, 48], ['scarecrow', 120, -10.4, 0, 1.1, 8],
      ['camphor', 23.9, 9.6, .7, .95, 25], ['zelkova', 48, -9.8, .6, .9, 36], ['pine', 48, 9, .5, .8, 2], ['camphor', 24, 25, 7, 1.4, 6], ['zelkova', 24, 30, 9, 1.4, 17], ['camphor', 24, -30, 8, 1.5, 14], ['cedar', 14, 38, 12, 1.5, 3], ['cedar', 14, -40, 12, 1.5, 9],
      ['bamboo', 60, 11.2, .8, 1, 48], ['bamboo', 80, -11, .8, 1, 60], ['bush', 10, 7.6, .4, .85, 4], ['bush', 15, -7.7, .4, .8, 1], ['sunflowers', 24, -8.4, .4, 1.1, 16], ['sunflowers', 40, 8.4, .4, 1.1, 31], ['pole', 30, -8.8, 0, 1, 5], ['machine', 120, 9.4, 0, 1, 90],
      ['pagoda', 240, 27, 0, 1.4, 130], ['torii', 240, .001, 0, 1, 118], ['lamp', 240, 7.4, 0, 1, 114], ['lamp', 240, -7.4, 0, 1, 114]], 29),
    backdrop(art) {
      const random = scatter(31)
      for (const [z, high, light, dark] of [[-212, 34, '#8fb8dc', '#bfdde6'], [-204, 23, '#86c3a8', '#bfe3cf'], [-196, 13, '#7cc77e', '#b4e0a4']] as const)
        for (let i = 0; i < 12; i++) art.add(ball(30 + random() * 14, high * (.6 + random() * .5), 6, 2, 22), fade(light, dark, high, 0), { at: [-215 + i * 39 + random() * 14, -2, z] })
      for (const [x, y, size] of [[-130, 58, 14], [-62, 76, 9], [20, 64, 12], [110, 74, 15], [175, 46, 10]]) cloud(art, [x, y, -190], size)
    },
  }),
  sakura: () => ({
    ground: {
      road: '#8b86a5', road2: '#807b9b', line: '#fffdf6', curb: '#ff7d94', curb2: '#fffaf2',
      left: ['#ffeccb', '#ffe4b8'], right: ['#a9e07f', '#9ad873'], sea: ['#74e0e6', '#3fa9e6'], haze: '#d9f1fb', glow: 0,
    },
    sky: { top: '#4eaef2', middle: '#a5defa', sun: '#fffbe6', glow: '#fff3c9', sunAt: [.42, .5, -1], sunSize: .045, stars: 0 },
    tint: '#b48fc4',
    drift: { motif: 'petal', colors: ['#ffb7cf', '#ffd3e0', '#ffffff'] },
    kinds: {
      cherry: () => broadleaf([['#fff0f5', '#ffadc9'], ['#ffdce8', '#fb9abd']], 11, ['#9d6c67', '#6d454b']),
      pine: () => pine(['#7fc46f', '#2f7d5b'], 5), house: () => townhouse(), houseWhite: () => familyHouse(), shop: cornerShop,
      palm,
      torii: () => torii(14.4, 7.2, red, '#3f3557'),
      lamp: () => stoneLantern('#ffe9a3'),
      flag: () => flag('#ff7d9c', '#fffdf2'), flagBlue: () => flag('#5fb7ee', '#fffdf2'),
      fence: () => fence('#fffaf0'), bush: () => hedge(['#98e07c', '#4fae62'], 3, '#ffffff'), boat,
      parasol: () => {
        const art = new Sculpt()
        art.add(new CylinderGeometry(.05, .05, 2.2, 8), '#fff8ea', { at: [0, 1.1, 0] })
        art.add(turned([[0, .62], [.6, .45], [1.15, 0], [1.05, -.02]], { segments: 24, pleats: 8, pleat: .05, smooth: 10 }), (point, color) => { color.set(Math.floor((Math.atan2(point.x, point.z) / Math.PI + 1) * 4) % 2 ? '#fff6ea' : '#ff7389') }, { at: [0, 1.9, 0] })
        art.add(ball(1.05, .05, .5, 6, 16), '#7fd6f5', { at: [.3, .06, .5] })
        return art
      },
    },
    slots: plant([['cherry', 12, 9.2, 1.6, 1.15], ['cherry', 20, 23, 7, 1.35, 5], ['bush', 11, 7.4, .8, 1, 3], ['bush', 16, 20, 12, 1.4], ['palm', 24, -8.8, 1.4, 1.1, 8], ['parasol', 30, -11.5, 1.2, 1, 17],
      ['house', 60, 14.5, .6, 1, 12], ['houseWhite', 60, 14.5, .6, 1, 32], ['shop', 120, 15, 0, 1, 51], ['pine', 24, 11.5, 1, .9, 21],
      ['fence', 6, -6.9, 0], ['flag', 40, 7, 0, 1, 10], ['flagBlue', 40, 7, 0, 1, 30], ['lamp', 60, -7.6, 0, 1, 2], ['boat', 40, -30, 26, 1.7, 12], ['torii', 120, .001, 0, 1, 60]], 91),
    backdrop(art) {
      fuji(art, ['#6f8fd8', '#a9c8ee'], '#ffffff', ['#a6dcb8', '#c9ecdd'], 46)
      for (const [x, y, size] of [[-120, 46, 13], [-55, 62, 9], [10, 72, 11], [118, 56, 14], [170, 36, 10]]) cloud(art, [x, y, -190], size)
    },
  }),
  neon: () => ({
    ground: {
      road: '#3a3567', road2: '#322e5b', line: '#fff3b8', curb: '#ff5fa8', curb2: '#56e4ff',
      left: ['#4a3f7d', '#443a75'], right: ['#4a3f7d', '#443a75'], haze: '#5b3f8e', glow: 1, pave: '#7467a8',
    },
    sky: { top: '#141136', middle: '#3a2a75', sun: '#fff3cf', glow: '#ffb6e6', sunAt: [-.36, .55, -1], sunSize: .06, stars: 1 },
    tint: '#8d7bd0',
    drift: { motif: 'bubble', colors: ['#ffd36b', '#ff9ccf', '#8fe9ff'] },
    kinds: {
      towerA: () => building(5, ['#6a55b4', '#4a3b8c'], ['#ffe08a', '#ffc46b', '#7ef0ff']),
      towerB: () => building(18, ['#8a4f9f', '#5c3a86'], ['#ffd9f0', '#ffe08a', '#ff9ccf']),
      towerC: () => building(31, ['#4b6bb5', '#3b4a92'], ['#b9f6ff', '#ffe08a', '#8fe9ff']),
      machine: () => machine('#ff5f7f'), machineBlue: () => machine('#4db5ff'),
      post: () => lampPost('#6f62a5', '#fff0b0'), festoon: () => festoon('#b8416a'),
      cherry: () => broadleaf([['#ffc9e6', '#cf6cb0'], ['#ffb5dc', '#bd5ca4']], 11, ['#7c5676', '#4d3553']), bush: () => hedge(['#7a8fdc', '#4a549f'], 3, '#ffb0dc'),
      shop: cornerShop, shopNoodle: noodleShop,
    },
    slots: plant([['shop', 60, 13.4, 0, 1, 14], ['shopNoodle', 60, 12.8, 0, 1, 44], ['shopNoodle', 60, -12.8, 0, 1, 24], ['shop', 60, -13.4, 0, 1, 54],
      ['towerA', 60, 14.5, 0, 1, 2], ['towerB', 60, 14.5, 0, 1, 25], ['towerC', 60, 14.5, 0, 1, 34], ['towerB', 60, -14.5, 0, 1, 4], ['towerC', 60, -14.5, 0, 1, 14], ['towerA', 60, -14.5, 0, 1, 38], ['towerA', 24, 24, 3, 1.35, 9], ['towerC', 24, 24, 3, 1.35, 20], ['towerB', 24, -24, 3, 1.35, 6], ['towerC', 24, -24, 3, 1.35, 18],
      ['post', 24, -6.9, 0, 1, 12], ['post', 24, 6.9, 0, 1, 12], ['machine', 30, 9.3, 0, 1, 5], ['machineBlue', 30, -9.3, 0, 1, 20], ['cherry', 24, 8.8, .6, .75, 0], ['cherry', 24, -8.8, .6, .75, 6], ['bush', 12, 7.7, .3, .7, 5], ['bush', 12, -7.7, .3, .7, 2], ['festoon', 60, .001, 0, 1, 34]], 47),
    backdrop(art) {
      const random = scatter(7)
      for (let i = 0; i < 46; i++) {
        const high = 12 + random() * 34, x = -210 + i * 9.4
        art.add(new BoxGeometry(8.6, high, 4), fade(i % 2 ? '#4d3b8c' : '#5a4299', '#6b4a9c', high, 0), { at: [x, high / 2 - 3, -195 - random() * 9] })
        for (let k = 0; k < 6; k++) art.add(new BoxGeometry(1, 1.3, .2), k % 2 ? '#ffd98a' : '#ff9ccf', { at: [x - 2.6 + random() * 5.2, 3 + random() * (high - 8), -190] })
      }
      // A pagoda-roofed tower above the skyline.
      for (let i = 0; i < 5; i++) {
        art.add(new BoxGeometry(10 - i * 1.4, 7, 4), '#ff6f9c', { at: [58, 6 + i * 9, -186] })
        art.add(turned([[2, 2.6], [8.6 - i * 1.1, .3], [8.2 - i * 1.1, -.4]], { segments: 4 }), '#3a2a75', { at: [58, 10.6 + i * 9, -186], turn: [0, Math.PI / 4, 0] })
      }
    },
  }),
  momiji: () => ({
    ground: {
      road: '#8f7390', road2: '#846a88', line: '#fff6de', curb: '#e8505b', curb2: '#fff2dc',
      left: ['#f3c766', '#ebb956'], right: ['#e6a45c', '#dd9850'], haze: '#ffd9b8', glow: .18,
    },
    sky: { top: '#7763b8', middle: '#ff9d84', sun: '#fff6cf', glow: '#ffd08a', sunAt: [-.3, .13, -1], sunSize: .1, stars: 0 },
    tint: '#b98aa6',
    drift: { motif: 'leaf', colors: ['#ff7a4d', '#ffb347', '#e8505b'] },
    kinds: {
      maple: () => broadleaf([['#ffb765', '#e2503f'], ['#ff8f5a', '#c93a3c']], 11), ginkgo: () => zelkova([['#fff0a0', '#f3b338'], ['#ffe27a', '#e69d2b']], 8),
      cedar: () => cedar(['#8fae62', '#46714f'], 4), farm: () => farmhouse(6), house: () => townhouse('#6a5a72'), pagoda: () => pagoda(3),
      torii: () => torii(14.4, 7.2, '#f05a4f', '#463252'), lamp: () => stoneLantern('#ffe08a'), scarecrow, sheaf,
      bush: () => hedge(['#f0bd62', '#c4743a'], 3, '#ff7a5f'), fence: () => fence('#e8505b'), post: () => lampPost('#6d4a5c', '#ffe9a3'),
    },
    slots: plant([['farm', 80, 15, .6, 1, 30], ['house', 80, 15, .6, 1, 70], ['pagoda', 240, -19, 0, 1.5, 150], ['farm', 120, -16, 1, 1, 68], ['cedar', 20, 25, 9, 1.35, 8], ['cedar', 24, -26, 9, 1.3, 2], ['maple', 12, 9.4, 1.2, 1.1], ['ginkgo', 30, 20, 5, 1.3, 6], ['maple', 24, -9.4, 1.4, 1.1, 4], ['ginkgo', 24, -17, 8, 1.3, 14], ['sheaf', 9, -12, 9, 1.1, 2], ['scarecrow', 80, -11.5, 1, 1.3, 40], ['bush', 11, 7.5, .6, 1, 3], ['lamp', 20, -7.3, 0, .95], ['lamp', 20, 7.3, 0, .95, 10],
      // A tunnel of gates, like the path up to a fox shrine.
      ...[0, 7, 14, 21, 28].map((offset): Row => ['torii', lap, .001, 0, 1, 90 + offset]), ['torii', lap, .001, 0, 1, 205]], 63),
    backdrop(art) {
      fuji(art, ['#8263a8', '#e59a94'], '#fff1e4', ['#d98a72', '#f0b58e'], 40)
      for (const [x, y, size] of [[-130, 34, 11], [-20, 58, 8], [90, 60, 12], [165, 40, 10]]) cloud(art, [x, y, -190], size)
    },
  }),
}
