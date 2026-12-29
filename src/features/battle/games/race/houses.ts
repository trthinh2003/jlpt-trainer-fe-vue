import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, Shape } from 'three'
import { scatter } from '../../engine/scenery'
import { ball, fade, heart, lock, plate, Sculpt, smoothNormals, star, surface, turned, type Paint } from '../../engine/sculpt'

const box = (x: number, y: number, z: number) => new BoxGeometry(x, y, z)

interface Roof { long: number; deep: number; rise: number; sag?: number; ribs?: number; thick?: number; lift?: number; steps?: number }
/** One slope of a roof, from the ridge (z = 0) down to the eave. Ribs run downhill like rows of tiles. */
function slope({ long, deep, rise, sag = .12, ribs = 0, thick = .14, lift = 0, steps = 9 }: Roof, side: number) {
  const across = ribs ? ribs * 4 : 14
  const points: number[] = [], shade: number[] = [], faces: number[] = []
  const wide = across + 1
  for (const under of [0, 1]) for (let j = 0; j <= steps; j++) for (let i = 0; i <= across; i++) {
    const t = j / steps, u = i / across * 2 - 1
    const curve = -rise * t - sag * Math.sin(Math.PI * t) + lift * u ** 4 * t
    const rib = ribs ? Math.max(0, Math.cos(i / 4 * Math.PI * 2)) : 0
    // Each course of tiles overlaps the next one.
    const course = ribs ? .05 * (1 - (t * steps) % 1) * (j % 2) : 0
    points.push(u * long / 2, curve + (under ? -thick : rib * .07 + course), side * deep * t)
    shade.push(under ? .5 : ribs ? .72 + .34 * rib - (j % 2 ? .1 : 0) : .82 + .18 * Math.sin(i * 12.9 + j * 4.1), 0)
  }
  const at = (under: number, j: number, i: number) => (under * (steps + 1) + j) * wide + i
  const quad = (a: number, b: number, c: number, d: number) => { if (side > 0) faces.push(a, c, b, b, c, d); else faces.push(a, b, c, b, d, c) }
  for (let j = 0; j < steps; j++) for (let i = 0; i < across; i++) {
    quad(at(0, j, i), at(0, j, i + 1), at(0, j + 1, i), at(0, j + 1, i + 1))
    quad(at(1, j, i + 1), at(1, j, i), at(1, j + 1, i + 1), at(1, j + 1, i))
  }
  for (let i = 0; i < across; i++) quad(at(0, steps, i), at(0, steps, i + 1), at(1, steps, i), at(1, steps, i + 1))
  for (let j = 0; j < steps; j++) {
    quad(at(0, j, 0), at(0, j + 1, 0), at(1, j, 0), at(1, j + 1, 0))
    quad(at(0, j + 1, across), at(0, j, across), at(1, j + 1, across), at(1, j, across))
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  geometry.setAttribute('shade', new BufferAttribute(new Float32Array(shade), 2))
  geometry.setIndex(faces)
  return smoothNormals(geometry)
}

function roof(art: Sculpt, y: number, shape: Roof, paint: Paint, ridge: string, z = 0) {
  for (const side of [-1, 1]) art.add(slope(shape, side), paint, { at: [0, y, z] })
  art.add(ball(shape.long / 2 + .06, .15, .17, 6, 20), ridge, { at: [0, y + .06, z] })
  for (const end of [-1, 1]) art.add(ball(.16, .24, .2, 3, 12), ridge, { at: [end * shape.long / 2, y + .13, z] })
}

/** The triangle of wall under the roof. */
function gable(art: Sculpt, wide: number, high: number, x: number, y: number, paint: Paint) {
  const shape = new Shape().moveTo(-wide, 0).lineTo(0, high).lineTo(wide, 0)
  art.add(plate(shape, .1, 0), paint, { at: [x, y, 0], turn: [0, Math.PI / 2, 0] })
}

/** Glass in a frame with bars. `turn` faces it left (-1), front (0) or right (1). */
function pane(art: Sculpt, [x, y, z]: [number, number, number], wide: number, high: number, turn: number, frame: string, glass: Paint, bars = [1, 1]) {
  const out = turn ? [turn, 0] : [0, 1]
  const slab = (w: number, h: number, thick: number, dx: number, dy: number, paint: Paint, push: number, finish: number = surface.matte) =>
    art.add(turn ? box(thick, h, w) : box(w, h, thick), paint, { at: [x + out[0] * push + (turn ? 0 : dx), y + dy, z + out[1] * push + (turn ? dx : 0)] }, finish)
  slab(wide + .16, high + .16, .1, 0, 0, frame, 0)
  slab(wide, high, .1, 0, 0, glass, .02, surface.gem)
  for (let i = 1; i <= bars[0]; i++) slab(.045, high, .1, (i / (bars[0] + 1) - .5) * wide, 0, frame, .035)
  for (let i = 1; i <= bars[1]; i++) slab(wide, .045, .1, 0, (i / (bars[1] + 1) - .5) * high, frame, .035)
}

const paper = '#fff5dc'
const sky = fade('#d9f5ff', '#8cc7ea', 3.4, 1)

function pot(art: Sculpt, x: number, z: number, bloom: string) {
  art.add(turned([[.18, .3], [.2, .28], [.13, 0], [0, 0]], { segments: 14 }), '#c8745a', { at: [x, 0, z] })
  for (let i = 0; i < 7; i++) art.add(ball(.13, .12, .13, 2, 8), i % 3 ? '#5fb45e' : bloom, { at: [x + Math.cos(i * 1.9) * .14, .4 + (i % 3) * .1, z + Math.sin(i * 1.9) * .13] })
}

function paperLantern(art: Sculpt, x: number, y: number, z: number, color: string) {
  art.add(ball(.2, .27, .2, 2.5, 16), fade('#fff0c0', color, y + .3, y - .1), { at: [x, y, z] })
  for (const end of [-.26, .26]) art.add(new CylinderGeometry(.09, .09, .06, 10), '#3f3249', { at: [x, y + end, z] })
}

/** An old town house: plaster, dark beams, paper doors, a veranda and a tiled roof. */
export function townhouse(tiles: Paint = '#5d6b8c', wall = '#fff3dc', wood = '#7a4d3b') {
  const art = new Sculpt()
  art.add(box(6.6, .4, 5.2), '#b8b2bf', { at: [0, .2, 0] })
  art.add(box(6, 2.7, 4.4), fade(wall, '#ead7bb', 2.8, .3), { at: [0, 1.7, 0] })
  for (const x of [-3, -1.5, 0, 1.5, 3]) for (const z of [-2.2, 2.2]) art.add(box(.2, 2.75, .2), wood, { at: [x, 1.72, z] })
  for (const z of [-1.1, 0, 1.1]) for (const x of [-3, 3]) art.add(box(.2, 2.75, .16), wood, { at: [x, 1.72, z] })
  for (const y of [.5, 1.35, 3]) {
    for (const z of [-2.22, 2.22]) art.add(box(6.15, .15, .14), wood, { at: [0, y, z] })
    for (const x of [-3.02, 3.02]) art.add(box(.14, .15, 4.5), wood, { at: [x, y, 0] })
  }
  for (const x of [-2.25, -.75, .75]) pane(art, [x, 1.7, 2.24], 1.22, 2, 0, wood, fade('#fffaf0', '#ffeec4', 2.6, .8), [2, 4])
  // Sliding door with a noren.
  pane(art, [2.25, 1.65, 2.24], 1.2, 2.2, 0, wood, '#a77c5a', [3, 0])
  for (const x of [-.4, 0, .4]) art.add(ball(.19, .36, .03, 7, 12), '#4c6fb5', { at: [2.25 + x, 2.38, 2.42] })
  for (const side of [-1, 1]) for (const z of [-1.2, 1.1]) pane(art, [side * 3.03, 2.1, z], .95, 1, side, wood, z > 0 ? paper : sky, [2, 1])
  // Veranda, its posts and a stepping stone.
  art.add(box(6.4, .13, 1.15), '#b98258', { at: [0, .5, 2.75] })
  for (let i = 0; i < 9; i++) art.add(box(.03, .02, 1.16), '#8d5f43', { at: [i * .75 - 3, .575, 2.75] })
  for (const x of [-3, -1, 1, 3]) art.add(new CylinderGeometry(.075, .085, 2.5, 10), wood, { at: [x, 1.7, 3.22] })
  art.add(ball(.6, .12, .34, 3, 16), '#a7a0b2', { at: [2.2, .1, 3.7] })
  for (const [i, x] of [-2.6, -2.1].entries()) pot(art, x, 3.75, i ? '#ff8fae' : '#8a7bea')
  roof(art, 4.95, { long: 7.6, deep: 3.55, rise: 1.75, sag: .22, ribs: 19, lift: .24 }, tiles, '#46516e')
  for (const side of [-1, 1]) {
    gable(art, 2.35, 1.42, side * 3, 3.02, wall)
    art.add(box(.13, 1.35, .15), wood, { at: [side * 3.07, 3.65, 0] })
    art.add(box(.13, .14, 2.6), wood, { at: [side * 3.07, 3.72, 0] })
  }
  paperLantern(art, 1.45, 2.65, 3.3, '#ff7a5f')
  return art
}

/** A farmhouse under a steep thatched roof, like the ones in mountain villages. */
export function farmhouse(seed: number) {
  const art = new Sculpt()
  const random = scatter(seed)
  const wood = '#6d4838'
  art.add(box(6.2, .32, 5), '#a59db0', { at: [0, .16, 0] })
  art.add(box(5.6, 2, 4.2), fade('#c48f63', '#96664a', 2.2, .3), { at: [0, 1.3, 0] })
  for (let i = 0; i < 15; i++) for (const z of [-2.12, 2.12]) art.add(box(.05, 1.95, .05), '#80563f', { at: [i * .39 - 2.73, 1.3, z] })
  for (const x of [-2.8, -1.4, 0, 1.4, 2.8]) for (const z of [-2.1, 2.1]) art.add(box(.19, 2.1, .19), wood, { at: [x, 1.3, z] })
  for (const x of [-2.1, -.7]) pane(art, [x, 1.4, 2.16], 1.15, 1.45, 0, wood, fade('#fffaf0', '#ffe9b5', 2, .7), [2, 3])
  pane(art, [1.35, 1.3, 2.16], 1.9, 1.7, 0, wood, '#8d6146', [5, 1])
  for (const side of [-1, 1]) pane(art, [side * 2.83, 1.4, .3], 1.2, 1, side, wood, paper, [2, 1])
  // Bundles of straw, trimmed at the eave.
  const straw: Paint = (point, color) => {
    color.set(random() < .5 ? '#cfa766' : '#bd9152').multiplyScalar(.82 + .06 * point.y / 2 + random() * .16)
  }
  roof(art, 6.3, { long: 6.9, deep: 3.05, rise: 4.35, sag: -.18, thick: .46, steps: 14 }, straw, '#8a6844')
  for (let i = 0; i < 7; i++) art.add(lock([[i * 1 - 3, 6.05, .52], [i * 1 - 3, 6.72, 0], [i * 1 - 3, 6.05, -.52]], [.085, .1, .085], { flat: 1, steps: 7, sides: 7 }), '#6d4838')
  for (const side of [-1, 1]) {
    gable(art, 2.35, 3.55, side * 2.72, 2.22, fade('#d9ab78', '#a87750', 5.6, 2.2))
    pane(art, [side * 2.82, 3.35, 0], 1.3, .8, side, wood, paper, [3, 1])
    pane(art, [side * 2.82, 4.6, 0], .6, .55, side, wood, paper, [1, 1])
  }
  // Firewood under the eave, and persimmons hung up to dry.
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) art.add(new CylinderGeometry(.13, .13, .7, 9), i % 2 ? '#d4a06c' : '#b98153', { at: [3.35, .3 + row * .23, i * .27 - .9 + row * .13], turn: [0, 0, Math.PI / 2] })
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) art.add(ball(.085), '#ff8a3c', { at: [i * .24 - 2.6, 2.1 - k * .2, 2.55] })
  return art
}

const slate: Paint = '#6c7391'
/** A two-storey family house with a balcony and a small garden wall. */
export function familyHouse(wall: [string, string] = ['#fffaf0', '#f0dfc6'], accent = '#e98a72', tiles = slate) {
  const art = new Sculpt()
  art.add(box(6.4, .3, 5.2), '#c4bfca', { at: [0, .15, 0] })
  art.add(box(5.8, 5, 4.4), fade(wall[0], wall[1], 5.2, .3), { at: [0, 2.7, 0] })
  art.add(box(5.86, .16, 4.46), accent, { at: [0, 2.78, 0] })
  art.add(box(2.2, 5, .3), accent, { at: [1.8, 2.7, 2.15] })
  pane(art, [-1.4, 1.45, 2.24], 2.3, 1.7, 0, '#ffffff', sky, [1, 0])
  pane(art, [-1.4, 4.05, 2.24], 2, 1.6, 0, '#ffffff', sky, [1, 0])
  pane(art, [1.8, 4.1, 2.33], 1.1, 1.1, 0, '#ffffff', sky, [1, 1])
  for (const side of [-1, 1]) for (const y of [1.6, 4.1]) {
    pane(art, [side * 2.93, y, .9], 1.1, 1.1, side, '#ffffff', sky, [1, 1])
    pane(art, [side * 2.93, y, -1.1], .8, 1.1, side, '#ffffff', y > 3 ? '#ffe9a8' : sky, [1, 0])
  }
  // Porch, door and mail box.
  art.add(box(1.9, .16, 1.3), '#f7efe4', { at: [1.8, 2.72, 2.85] })
  for (const x of [1, 2.6]) art.add(new CylinderGeometry(.06, .06, 2.4, 10), '#fffaf2', { at: [x, 1.5, 3.35] })
  art.add(box(1.05, 2.1, .12), '#8a5a44', { at: [1.8, 1.35, 2.34] })
  art.add(box(.3, 1.4, .06), '#ffe9a8', { at: [1.58, 1.5, 2.41] }, surface.gem)
  art.add(ball(.06), '#ffd76a', { at: [2.14, 1.3, 2.45] }, surface.gem)
  art.add(box(1.7, .16, .8), '#aaa3b5', { at: [1.8, .3, 3.1] })
  // Balcony with futons out to air.
  art.add(box(3, .14, 1.1), '#f7efe4', { at: [-1.4, 3.02, 2.75] })
  for (let i = 0; i < 11; i++) art.add(box(.06, .72, .06), '#ffffff', { at: [-2.85 + i * .29, 3.42, 3.25] })
  art.add(box(3.1, .09, .12), '#ffffff', { at: [-1.4, 3.8, 3.25] })
  for (const [x, color] of [[-2.2, '#ffb3c8'], [-1.15, '#a9dcf5']] as const) art.add(ball(.42, .44, .09, 7, 14), color, { at: [x, 3.52, 3.33] })
  roof(art, 6.85, { long: 6.9, deep: 3.1, rise: 1.65, sag: 0, ribs: 15, thick: .16 }, tiles, '#555b78')
  for (const side of [-1, 1]) {
    gable(art, 2.3, 1.5, side * 2.88, 5.18, wall[0])
    art.add(new CylinderGeometry(.3, .3, .1, 18), accent, { at: [side * 2.96, 5.75, 0], turn: [0, 0, Math.PI / 2] })
  }
  art.add(box(.7, 1.2, .7), '#d9957e', { at: [-1.7, 6.5, -1] })
  // Garden wall with greenery.
  for (const [x, wide] of [[-2.1, 2.6], [2.95, .7]]) art.add(box(wide, .8, .18), '#f2e6d3', { at: [x, .4, 4.1] })
  for (let i = 0; i < 8; i++) art.add(ball(.3, .26, .24, 2, 10), i % 2 ? '#69bf66' : '#83cf72', { at: [-3.2 + i * .32, .92, 4.05] })
  pot(art, .75, 3.6, '#ffd35a')
  return art
}

/** A corner shop with bright shelves behind the glass. */
export function cornerShop() {
  const art = new Sculpt()
  art.add(box(7.4, .22, 5.6), '#c9c4d0', { at: [0, .11, 0] })
  art.add(box(6.8, 3.5, 4.6), fade('#ffffff', '#e9e3ec', 3.7, .3), { at: [0, 1.95, 0] })
  for (const [i, color] of ['#ff6f87', '#ffd35a', '#2fc4b8'].entries()) {
    art.add(box(7.1, .27, .5), color, { at: [0, 3.68 - i * .27, 2.3] })
    for (const side of [-1, 1]) art.add(box(.5, .27, 4.7), color, { at: [side * 3.3, 3.68 - i * .27, 0] })
  }
  art.add(box(7.2, .2, 5), '#f7f2f7', { at: [0, 3.95, 0] })
  art.add(plate(heart(.32), .12, .03), '#ffffff', { at: [0, 3.42, 2.62] }, surface.gem)
  for (const x of [-2.4, -.95, 2.4]) pane(art, [x, 1.55, 2.32], 1.32, 2.4, 0, '#5b5670', fade('#fff6cf', '#ffe3a0', 2.7, .4), [0, 0])
  pane(art, [.75, 1.5, 2.32], 1.7, 2.5, 0, '#5b5670', '#d8f3fb', [1, 0])
  const goods = ['#ff6f87', '#ffd35a', '#59c9a5', '#7aa7ff', '#ff9d5c']
  for (const x of [-2.4, -.95, 2.4]) for (let row = 0; row < 4; row++) for (let i = 0; i < 5; i++) art.add(box(.19, .3, .05), goods[(i * 2 + row) % 5], { at: [x + (i - 2) * .24, .7 + row * .5, 2.42] })
  for (const side of [-1, 1]) pane(art, [side * 3.42, 1.7, .6], 2.2, 1.6, side, '#5b5670', '#ffeebb', [2, 0])
  // Ice cream freezer, bin and a tall sign.
  art.add(ball(.62, .42, .4, 6, 18), '#7fd3f2', { at: [-2.4, .62, 3] })
  art.add(ball(.56, .08, .34, 6, 16), '#eafaff', { at: [-2.4, 1.04, 3] }, surface.gem)
  art.add(ball(.24, .45, .24, 5, 14), '#59c9a5', { at: [2.9, .55, 2.95] })
  art.add(new CylinderGeometry(.09, .11, 5, 10), '#e4dfe9', { at: [4.1, 2.5, 2.5] })
  art.add(ball(.8, .55, .14, 6, 20), '#ff6f87', { at: [4.1, 5, 2.5] })
  art.add(plate(star(.34), .06, .02), '#fffaf0', { at: [4.1, 5, 2.68] }, surface.gem)
  return art
}

/** A noodle shop: curtain, red lanterns, bench and a warm window. */
export function noodleShop() {
  const art = new Sculpt()
  const wood = '#8b4f3c'
  art.add(box(5.4, .26, 4.8), '#a59db0', { at: [0, .13, 0] })
  art.add(box(4.9, 3, 4), fade('#d59563', '#a9653f', 3.2, .3), { at: [0, 1.7, 0] })
  for (let i = 0; i < 13; i++) art.add(box(.06, 2.95, .05), '#93583d', { at: [i * .4 - 2.4, 1.7, 2.02] })
  pane(art, [-1.1, 1.65, 2.05], 2, 1.3, 0, wood, fade('#fff3c0', '#ffc969', 2.3, 1), [3, 1])
  pane(art, [1.3, 1.4, 2.05], 1.4, 2.2, 0, wood, '#ffdf9a', [2, 4])
  for (const side of [-1, 1]) {
    for (let i = 0; i < 11; i++) art.add(box(.05, 2.95, .06), '#93583d', { at: [side * 2.46, 1.7, i * .4 - 2] })
    pane(art, [side * 2.47, 1.8, .2], 1.5, 1.05, side, wood, fade('#fff3c0', '#ffc969', 2.3, 1.2), [3, 1])
    for (const [i, z] of [-1.5, -1.05].entries()) art.add(new CylinderGeometry(.2, .2, .55, 14), i ? '#c98f5c' : '#b57c4c', { at: [side * 2.75, .5, z] })
  }
  for (let i = 0; i < 4; i++) art.add(ball(.2, .42, .03, 7, 12), '#c93b4c', { at: [.68 + i * .42, 2.32, 2.3] })
  art.add(plate(star(.13), .02, .006), paper, { at: [1.3, 2.34, 2.36] })
  roof(art, 4.4, { long: 6, deep: 3.1, rise: 1.4, sag: .2, ribs: 15, lift: .2 }, '#48566f', '#374259')
  for (const side of [-1, 1]) gable(art, 2.1, 1.02, side * 2.42, 3.2, '#d59563')
  // Sign board over the entrance.
  art.add(ball(1.7, .36, .1, 8, 20), '#5b3a34', { at: [0, 3.35, 2.75] })
  for (const x of [-.95, 0, .95]) art.add(ball(.2, .12, .03, 2, 14), '#ffe0a0', { at: [x, 3.3, 2.86] })
  for (const x of [-.95, 0, .95]) art.add(lock([[x - .16, 3.43, 2.87], [x, 3.5, 2.87], [x + .16, 3.43, 2.87]], [.02, .02], { flat: 1, steps: 5, sides: 5 }), '#ffe0a0')
  for (const x of [-2.2, .35, 2.35]) paperLantern(art, x, 2.62, 2.75, '#f4453f')
  art.add(box(1.8, .12, .5), '#b9774e', { at: [-1.1, .62, 3] })
  for (const x of [-1.85, -.35]) art.add(box(.12, .5, .44), wood, { at: [x, .35, 3] })
  pot(art, 2.35, 3, '#ff8fae')
  return art
}

/** A slim pagoda. Each storey is a little smaller than the one below. */
export function pagoda(storeys = 3, post = '#e4544c', tiles = '#4e5d78') {
  const art = new Sculpt()
  art.add(box(5.6, .6, 5.6), '#b5aebb', { at: [0, .3, 0] })
  for (let i = 0; i < storeys; i++) {
    const wide = 3.6 - i * .6, y = .6 + i * 2.75
    art.add(box(wide, 1.75, wide), '#fff3dc', { at: [0, y + .88, 0] })
    for (const x of [-1, 0, 1]) for (const z of [-1, 1]) {
      art.add(box(.18, 1.8, .18), post, { at: [x * wide / 2, y + .9, z * wide / 2] })
      art.add(box(.18, 1.8, .18), post, { at: [z * wide / 2, y + .9, x * wide / 2] })
    }
    art.add(box(wide + 1, .1, wide + 1), post, { at: [0, y + .1, 0] })
    for (const side of [0, 1, 2, 3]) {
      const a = side * Math.PI / 2
      art.add(box(wide * .3, 1.1, .08), '#8d5a44', { at: [Math.sin(a) * (wide / 2 + .03), y + .75, Math.cos(a) * (wide / 2 + .03)], turn: [0, a, 0] })
      art.add(box(wide + .9, .07, .07), post, { at: [Math.sin(a) * (wide / 2 + .46), y + .5, Math.cos(a) * (wide / 2 + .46)], turn: [0, a, 0] })
    }
    // Eaves that curl up at the corners.
    const eave = wide / 2 + 1.25
    const geometry = turned([[.35, .95], [eave * .45, .42], [eave * .8, .13], [eave * 1.32, .02], [eave * 1.3, -.12], [wide * .5, -.05]], { segments: 48, smooth: 18, pleats: 24, pleat: .018 })
    const at = geometry.attributes.position.array as Float32Array
    for (let k = 0; k < at.length; k += 3) {
      const reach = Math.max(Math.abs(at[k]), Math.abs(at[k + 2])), away = Math.hypot(at[k], at[k + 2]) || 1
      const square = away / (reach || 1)
      const next = away * square / 1.32
      at[k] *= next / away
      at[k + 2] *= next / away
      at[k + 1] += .5 * Math.max(0, square - 1.12) * (away / eave) ** 2 * 2.2
    }
    art.add(smoothNormals(geometry), fade(tiles, new Color(tiles).multiplyScalar(.72).getStyle(), y + 2.7, y + 1.8), { at: [0, y + 1.85, 0] })
    for (const x of [-1, 1]) art.add(turned([[0, .12], [.07, .06], [.1, -.08], [0, -.08]], { segments: 10 }), '#ffd76a', { at: [x * eave * .92, y + 1.75, eave * .92] }, surface.gem)
  }
  const top = .6 + storeys * 2.75
  art.add(new CylinderGeometry(.05, .08, 2, 10), '#ffd76a', { at: [0, top + .9, 0] }, surface.gem)
  for (let i = 0; i < 5; i++) art.add(new CylinderGeometry(.24 - i * .03, .24 - i * .03, .06, 14), '#ffd76a', { at: [0, top + .6 + i * .22, 0] }, surface.gem)
  art.add(ball(.13), '#ffd76a', { at: [0, top + 1.95, 0] }, surface.gem)
  return art
}

/** A pole with wires, seen along every country road. */
export function powerPole(reach: number) {
  const art = new Sculpt()
  art.add(new CylinderGeometry(.1, .15, 7.2, 12), fade('#c9c2cf', '#968da3', 7, 0), { at: [0, 3.6, 0] })
  for (const y of [6.3, 6.85]) {
    art.add(box(1.7, .1, .1), '#7f7590', { at: [0, y, 0] })
    for (const x of [-.7, .7]) {
      art.add(new CylinderGeometry(.05, .06, .16, 8), '#fffaf0', { at: [x, y + .12, 0] })
      art.add(lock([[x, y + .2, 0], [x, y - .25, -reach * .25], [x, y - .42, -reach * .5], [x, y - .25, -reach * .75], [x, y + .2, -reach]], [.018, .018], { flat: 1, steps: 12, sides: 4 }), '#5a5169')
    }
  }
  art.add(new CylinderGeometry(.26, .26, .72, 14), '#aaa1b5', { at: [.36, 5.4, 0] })
  return art
}
