import { CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, type Scene } from 'three'
import { noodleShop } from '@/shared/engine/houses'
import { hedge } from '@/shared/engine/plants'
import { gradient, scatter } from '@/shared/engine/scenery'
import { petal, plate, Sculpt } from '@/shared/engine/sculpt'
import { inked } from '@/shared/engine/toon'
import { ground, type Lot } from './ground'
import { cherry, sceneInk, stand } from './kit'
import type { Solid, Stage } from './plan'
import { bicycle, cone, easel, flowerPot, mirrorPost, pole, postbox, signal, vending, wire } from './props'
import { block, koban, konbini, station, windowGlass, type Block } from './shops'
import { board, fonts, lettering, projecting } from './signs'
import { skyline } from './skyline'
import { poles, postboxAt, trees } from './stationPlan'

/** Distance from the middle of the road to the shop fronts. */
const front = 4.7

export function createStreet(scene: Scene): Stage {
  const lots: Lot[] = []
  const solids: Solid[] = []
  scene.background = gradient([[0, '#5fb4f2'], [.45, '#a5d8fb'], [.72, '#dff1fd'], [1, '#fdeede']])
  const plain = new Mesh(new PlaneGeometry(260, 120), new MeshBasicMaterial({ color: '#cdc3cf' }))
  plain.rotation.x = -Math.PI / 2
  plain.position.set(0, -.04, -42)
  scene.add(plain)
  const glass = windowGlass()
  const put = (thing: Group | Sculpt, side: -1 | 1, z: number, lot: Omit<Lot, 'x' | 'z'>, out = 0) => {
    const group = thing instanceof Sculpt ? stand(thing) : thing
    const x = side * (front + lot.d / 2 + out)
    group.position.set(x, 0, z)
    group.rotation.y = -side * Math.PI / 2
    scene.add(group)
    lots.push({ x, z, ...lot })
    solids.push([x - lot.d / 2 - .1, x + lot.d / 2 + .1, z - lot.w / 2, z + lot.w / 2])
  }
  const house = (side: -1 | 1, z: number, spec: Block) => put(block(spec, glass), side, z, { w: spec.w, h: spec.h, d: spec.d ?? 5 })

  house(-1, 11.6, { w: 6.6, h: 11.2, wall: ['#f3d9c4', '#dcb59c'], style: 'mansion', seed: 5, shop: { text: 'クリーニング', bg: '#3f7fe0', fg: '#ffffff', awning: ['#8fc0ff', '#ffffff'] } })
  put(konbini(glass), -1, 4.2, { w: 7.4, h: 4.3, d: 5 })
  house(-1, -2.9, { w: 6, h: 10.4, wall: ['#e7f0ea', '#b7d0c3'], style: 'tile', seed: 12, shop: { text: '喫茶 こもれび', bg: '#5a3a2e', fg: '#ffe9c2', awning: ['#3f7a5c', '#f6efdc'], font: fonts.brush } })
  house(-1, -8.6, { w: 4.8, h: 13, wall: ['#d8def2', '#a9b5da'], style: 'office', seed: 23, shop: { text: 'ほんのもり', bg: '#fff6dd', fg: '#2f6a4f', awning: ['#ffcf6b', '#fff6e2'] } })

  house(1, 12, { w: 6.4, h: 12.8, wall: ['#dfe4f4', '#b3bedd'], style: 'office', seed: 31, shop: { text: 'くすり', bg: '#ffffff', fg: '#e0433d', awning: ['#ff8f8f', '#ffffff'] } })
  house(1, 5.6, { w: 6.2, h: 9.3, wall: ['#ffe6c9', '#e8bd92'], style: 'mansion', seed: 47, shop: { text: 'はなや すみれ', bg: '#f7e4f4', fg: '#8a3f86', awning: ['#c79be0', '#fff4fb'], font: fonts.brush } })
  put(noodleShop(), 1, -.5, { w: 5.4, h: 4.4, d: 4.8 }, -.25)
  house(1, -6.2, { w: 5.6, h: 11.6, wall: ['#f6c9c0', '#d99a92'], style: 'tile', seed: 58, shop: { text: 'まるみ食堂', bg: '#b63a35', fg: '#fff3d8', awning: ['#e0564c', '#fff0dc'], font: fonts.brush } })
  put(koban(glass), 1, -11.5, { w: 4.6, h: 3.9, d: 3.6 })

  // The street ends at a crossing, with shops on its far side.
  const crossing = new Mesh(new PlaneGeometry(44, 3.4), new MeshBasicMaterial({ color: '#8d8a9b' }))
  crossing.rotation.x = -Math.PI / 2
  crossing.position.set(0, -.02, 18.7)
  scene.add(crossing)
  const beyond: [number, Block][] = [
    [-7.5, { w: 7.3, h: 11, wall: ['#f9e2b4', '#dcb87c'], style: 'mansion', seed: 71, shop: { text: 'パン こむぎ', bg: '#8a5a3c', fg: '#fff3d8', awning: ['#f2a65a', '#fff6e2'] } }],
    [0, { w: 7.3, h: 9.4, wall: ['#d9ecef', '#a5c8cf'], style: 'tile', seed: 83, shop: { text: 'カメラの ほし', bg: '#2b3a67', fg: '#ffe38a', awning: ['#5b86c9', '#ffffff'] } }],
    [7.5, { w: 7.3, h: 12.4, wall: ['#ecd9ec', '#c3a5c9'], style: 'office', seed: 97, shop: { text: 'そば処 むさし', bg: '#3c2c28', fg: '#ffe9c2', awning: ['#7c9a6b', '#f6efdc'], font: fonts.brush } }],
  ]
  for (const [x, spec] of beyond) {
    const shop = block(spec, glass)
    shop.position.set(x, 0, 23.6)
    shop.rotation.y = Math.PI
    scene.add(shop)
  }

  const hall = station(glass)
  hall.position.set(0, 0, -27)
  scene.add(hall)
  lots.push({ x: 0, z: -27, w: 5, h: 5.2, d: 15 })
  solids.push([-9, -3.05, -29.6, -24.3], [3.05, 9, -29.6, -24.3], [-3.05, 3.05, -30, -26.6])

  const hang = (text: string, side: -1 | 1, y: number, z: number, w: number, h: number, style: Parameters<typeof projecting>[3]) => {
    const { group, frame } = projecting(text, w, h, style)
    const x = side * (front - w / 2 - .18)
    group.position.set(x, y, z)
    const body = inked(frame.build()!, signInk)
    body.position.set(x, y, z)
    scene.add(group, body)
  }
  const signInk = sceneInk(.01)
  hang('カラオケ', -1, 7, -5.4, .95, 3.4, { bg: '#e6397f', fg: '#fff6a8', small: '3F' })
  hang('喫茶', -1, 4.5, -1.4, .74, 1.5, { bg: '#5a3a2e', fg: '#ffe9c2', font: fonts.brush })
  hang('歯科', -1, 8.1, -10.5, .85, 1.9, { bg: '#ffffff', fg: '#1b7fc4', small: '4F' })
  hang('本', -1, 4.6, -7.1, .8, .95, { bg: '#2f6a4f', fg: '#fff6dd' })
  hang('居酒屋まるみ', 1, 6.3, -4, .9, 4.4, { bg: '#201a33', fg: '#ffcf5a', font: fonts.brush })
  hang('英会話', 1, 8.3, -8.2, .85, 2.5, { bg: '#3067d8', fg: '#ffffff', small: '5F' })
  hang('薬', 1, 4.6, 9.3, .9, 1.05, { bg: '#ffffff', fg: '#e0433d' })
  hang('花', 1, 4.5, 3.1, .74, .9, { bg: '#f7e4f4', fg: '#a2489c', font: fonts.brush })
  hang('らーめん', 1, 3.75, 1.7, .66, 2.2, { bg: '#c8343f', fg: '#fff3d8', font: fonts.brush })

  const noren = board(1.72, .7, (pen, w, h) => {
    for (let i = 0; i < 4; i++) { pen.fillStyle = '#b92f3a'; pen.fillRect(i * w / 4 + 3, 0, w / 4 - 6, h); pen.fillStyle = '#fff3d8'; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.font = `${h * .56}px ${fonts.brush}`; pen.fillText('らーめん'[i], (i + .5) * w / 4, h * .5) }
  }, 220)
  noren.rotation.y = -Math.PI / 2; noren.position.set(front - .25 + 4.8 / 2 - 2.34, 2.3, -.5 + 1.3)
  const title = board(3.1, .56, lettering('一番星', { bg: '#4a2c28', fg: '#ffe0a0', font: fonts.brush }), 200)
  title.rotation.y = -Math.PI / 2; title.position.set(front - .25 + 2.4 - 2.9, 3.35, -.5)
  scene.add(noren, title)

  const art = new Sculpt()
  for (const [x, z] of poles) pole(art, x, z, -Math.sign(x))
  solids.push(...poles.map(([x, z]): Solid => [x - .2, x + .2, z - .2, z + .2]))
  const line = (a: number, b: number) => { for (const dx of [-.72, -.3, .3, .72]) for (const y of [7.25, 7.95]) wire(art, [poles[a][0] + dx, y, poles[a][1]], [poles[b][0] + dx, y, poles[b][1]], .55) }
  line(0, 1); line(1, 2)
  for (const dx of [-.5, .5]) { wire(art, [3.75 + dx, 7.95, 11], [3.75 + dx, 8.3, 21.1], .5); wire(art, [3.75 + dx, 7.95, -7.9], [9, 7.4, -24], .6) }
  for (const [x, y, z, p] of [[-4.8, 6, 1.1, 1], [4.8, 6.6, -3.6, 2], [-4.8, 7.4, -7, 1]] as const) wire(art, [poles[p][0], 6.9, poles[p][1]], [x, y, z], .25)
  signal(art, -3.8, -13.5, 1)
  signal(art, 3.8, -18.9, -1)
  mirrorPost(art, 3.85, -13.4)
  cone(art, -3.9, -5.6); cone(art, -3.9, -5.05)
  for (const x of [-3, -1.5, 1.5, 3]) art.add(new CylinderGeometry(.06, .07, .8, 12), '#e9e4ea', { at: [x, .4, -18.95] }).add(new CylinderGeometry(.064, .064, .1, 12), '#ff8a4c', { at: [x, .62, -18.95] })
  scene.add(stand(art, .011))

  const prop = (sculpt: Sculpt, x: number, z: number, turn: number, half = .5) => {
    const group = stand(sculpt, .009)
    group.position.set(x, 0, z); group.rotation.y = turn
    scene.add(group)
    solids.push([x - half, x + half, z - half, z + half])
  }
  prop(vending('#e0453f', 3), -4.25, -.35 + .6, Math.PI / 2, .6)
  prop(vending('#f2f0f6', 8), -4.25, -.35 - .62, Math.PI / 2, .6)
  prop(postbox(), postboxAt.x, postboxAt.z, -Math.PI / 2, .34)
  prop(bicycle('#3f7fe0'), -4.15, 8.6, Math.PI / 2 + .1, .4)
  prop(bicycle('#e0645c'), -4.1, 9.5, Math.PI / 2 - .05, .4)
  prop(bicycle('#f4f1f7'), 4.25, -3.4, Math.PI / 2, .4)
  for (const [x, z, seed, flower] of [[4.3, 6.9, 3, '#ff8fb2'], [4.3, 3.9, 4, '#ffd35a'], [4.32, 5.1, 6, '#b58be8'], [4.3, 5.95, 9, '#ffffff'], [-4.4, -4.4, 8, '#ffffff']] as const) {
    prop(flowerPot(seed, flower), x, z, 0, .25)
  }
  for (const [x, z, turn, text, bg, small] of [[3.7, .1, -1.1, 'ラーメン', '#2b2a33', '七百円'], [-3.75, -3.4, .6, 'コーヒー', '#39463c', '四百円']] as const) {
    const group = stand(easel(), .008)
    const face = board(.56, .82, lettering(text, { bg, fg: '#fffbe8', font: fonts.brush, small }), 260)
    face.rotation.x = -.12; face.position.set(0, .54, .036)
    group.add(face); group.position.set(x, 0, z); group.rotation.y = turn
    scene.add(group); solids.push([x - .3, x + .3, z - .3, z + .3])
  }
  for (const [i, [x, z]] of trees.entries()) {
    const group = stand(cherry([['#fff0f5', '#fbb0c9'], ['#ffe0ea', '#f598b7']], 11 + i * 7, ['#8f6660', '#5f4145']), .008)
    group.position.set(x, 0, z); group.scale.setScalar(i ? .86 : .78); group.rotation.y = i * 1.7
    scene.add(group); solids.push([x - .3, x + .3, z - .3, z + .3])
  }
  for (const s of [-1, 1]) { const g = stand(hedge(['#86c76f', '#4c9a5b'], 21 + s, '#ff9dbb'), .01); g.position.set(s * 6.4, 0, -22.6); g.scale.setScalar(.6); g.rotation.y = Math.PI / 2; scene.add(g) }
  skyline(scene)
  scene.add(ground(lots))

  const bits: { mesh: Mesh; seed: number }[] = []
  const shape = plate(petal(.05), .004, 0), pink = new MeshBasicMaterial({ color: '#ffc2d3', side: DoubleSide }), random = scatter(6)
  for (let i = 0; i < 46; i++) { const mesh = new Mesh(shape, pink); scene.add(mesh); bits.push({ mesh, seed: random() * 100 }) }
  return {
    solids,
    /** Blossoms drift through the air. */
    drift(t: number) {
      bits.forEach(({ mesh, seed }, i) => {
        const age = (t * .12 + seed) % 1, y = 4.6 * (1 - age)
        mesh.position.set(((seed * 7.3) % 9) - 4.5 + Math.sin(t * .9 + seed) * .5 - age * 1.2, y, 8 - ((i * 1.37 + seed) % 30) + Math.cos(t * .7 + seed) * .4)
        mesh.rotation.set(t * 1.4 + seed, t * 1.1 + i, seed)
      })
    },
  }
}
