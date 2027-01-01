import { BoxGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, TorusGeometry } from 'three'
import { scatter } from '@/shared/engine/scenery'
import { ball, fade, Sculpt, surface, turned, type P3, type Paint } from '@/shared/engine/sculpt'
import { box, rod, stand } from './kit'
import { interior } from './props'
import { board, fonts, lettering, painted } from './signs'

/** Goods on shelves, seen through the window. */
function shelf(art: Sculpt, x: number, z: number, wide: number, rows: number, random: () => number, turn = 0) {
  art.add(box(wide, rows * .42 + .1, .34), '#f4f0f6', { at: [x, (rows * .42 + .1) / 2, z], turn: [0, turn, 0] })
  for (let r = 0; r < rows; r++) for (let i = 0; i < wide / .17 - 1; i++) {
    const h = .2 + random() * .12
    const dx = -wide / 2 + .13 + i * .17, dz = .2
    art.add(box(.13, h, .1), interior[Math.floor(random() * 7)], { at: [x + dx * Math.cos(turn) + dz * Math.sin(turn), .1 + r * .42 + h / 2, z - dx * Math.sin(turn) + dz * Math.cos(turn)], turn: [0, turn, 0] })
  }
}

export const windowGlass = () => new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide, map: painted(2, 2, (pen, w, h) => {
  pen.clearRect(0, 0, w, h)
  const sky = pen.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, 'rgb(196 232 255 / .34)'); sky.addColorStop(1, 'rgb(196 232 255 / .1)')
  pen.fillStyle = sky; pen.fillRect(0, 0, w, h)
  pen.fillStyle = 'rgb(255 255 255 / .26)'
  for (const [a, b] of [[.12, .17], [.4, .05]]) { pen.beginPath(); pen.moveTo(w * a, h); pen.lineTo(w * (a + .36), 0); pen.lineTo(w * (a + .36 + b), 0); pen.lineTo(w * (a + b), h); pen.fill() }
}, 128) })

export function konbini(glass: MeshBasicMaterial) {
  const group = new Group(), art = new Sculpt(), room = new Sculpt(), random = scatter(41)
  const w = 7.4, h = 3.1, d = 5
  art.add(box(w, .14, d + .9), '#c6c2ce', { at: [0, .07, .3] })
  room.add(box(w - .5, .05, d - .1), '#fbf7ee', { at: [0, .16, 0] })
  room.add(box(w, h, .2), '#fffaf0', { at: [0, h / 2, -d / 2] })
  for (const s of [-1, 1]) art.add(box(.24, h + 1.2, d), fade('#ffffff', '#e4deea', h, 0), { at: [s * (w / 2 - .12), (h + 1.2) / 2, 0] })
  art.add(box(w, 1.2, d), '#fbf8fd', { at: [0, h + .6, 0] })
  for (const x of [-2, 0, 2]) room.add(box(1.5, .05, .24), '#ffffff', { at: [x, h - .05, .6] }, surface.gem)
  for (const [i, color] of ['#1fa8a0', '#ffffff', '#ff8a4c'].entries()) room.add(box(w + .06, .16, .1), color, { at: [0, h + .16 + i * .16, d / 2 + .03] })
  art.add(box(w + .3, .12, d + .3), '#dcd7e4', { at: [0, h + 1.24, 0] })
  shelf(room, -2.35, 1.5, 1.9, 2, random)
  shelf(room, 2.4, 1.5, 1.7, 2, random)
  shelf(room, -1.9, -1.9, 3, 5, random)
  shelf(room, 1.9, -1.9, 3, 5, random)
  room.add(box(1.9, .95, .6), '#1fa8a0', { at: [1.9, .6, -.4] }).add(box(2, .06, .7), '#fffdf6', { at: [1.9, 1.1, -.4] })
  room.add(box(.4, .34, .3), '#4b4660', { at: [1.6, 1.3, -.4] }).add(box(.7, .5, .4), '#ffd98a', { at: [2.4, 1.36, -.4] }, surface.gem)
  for (const x of [-3.45, -1.2, 1.2, 3.45]) art.add(box(.09, h - .15, .09), '#8f8ca0', { at: [x, h / 2 + .08, d / 2] })
  art.add(box(w - .5, .09, .09), '#8f8ca0', { at: [0, 2.55, d / 2] }).add(box(w - .5, .2, .09), '#8f8ca0', { at: [0, .24, d / 2] })
  art.add(box(.06, 2.3, .07), '#8f8ca0', { at: [0, 1.35, d / 2] })
  for (const s of [-1, 1]) art.add(box(.05, .5, .06), '#5b5870', { at: [s * .12, 1.3, d / 2 + .06] })
  group.add(stand(art, .011))
  group.add(stand(room, .009))
  const name = board(4.6, .58, (pen, pw, ph) => {
    lettering('ことりマート', { bg: '#ffffff', fg: '#12867f' })(pen, pw, ph)
    pen.fillStyle = '#ff8a4c'; pen.beginPath(); pen.ellipse(pw * .055, ph * .52, ph * .28, ph * .24, 0, 0, 7); pen.fill()
    pen.beginPath(); pen.moveTo(pw * .03, ph * .5); pen.lineTo(pw * .005, ph * .6); pen.lineTo(pw * .035, ph * .64); pen.fill()
    pen.fillStyle = '#3a2f45'; pen.beginPath(); pen.arc(pw * .05, ph * .46, ph * .035, 0, 7); pen.fill()
  })
  name.position.set(0, h + .86, d / 2 + .09)
  group.add(name)
  for (const [x, wide] of [[-2.32, 2.16], [2.32, 2.16], [-.6, 1.1], [.6, 1.1]]) {
    const pane = new Mesh(new PlaneGeometry(wide, 2.25), glass)
    pane.position.set(x, 1.42, d / 2 + .01); pane.renderOrder = 2
    group.add(pane)
  }
  for (const [x, text, bg, small] of [[-2.9, 'おにぎり', '#ff8a4c', '二個で250円'], [-1.75, '温かいお茶', '#2f8f5b', '新発売'], [3, '肉まん', '#c8343f', '150円']] as const) {
    const ad = board(.62, .84, lettering(text, { bg, fg: '#fffdf4', small }), 200)
    ad.position.set(x, 1.05, d / 2 + .05)
    group.add(ad)
  }
  return group
}

/** A neighborhood police box. */
export function koban(glass: MeshBasicMaterial) {
  const group = new Group(), art = new Sculpt(), room = new Sculpt()
  const w = 4.6, h = 3, d = 3.6
  art.add(box(w, .14, d + .8), '#c6c2ce', { at: [0, .07, .3] })
  room.add(box(w - .5, .04, d - .3), '#ece4d6', { at: [0, .16, 0] })
  room.add(box(w, h, .2), '#f6efe2', { at: [0, h / 2, -d / 2 + .1] })
  for (const s of [-1, 1]) art.add(box(.3, h, d), fade('#fbf5ea', '#dfd6cc', h, 0), { at: [s * (w / 2 - .15), h / 2, 0] })
  art.add(box(1.5, h, .2), fade('#fbf5ea', '#dfd6cc', h, 0), { at: [-w / 2 + .75, h / 2, d / 2 - .1] })
  art.add(box(w, .9, d), '#f3ebdf', { at: [0, h + .2, 0] })
  art.add(turned([[0, .8], [1.2, .46], [2.9, .02], [2.84, -.06], [0, -.06]], { segments: 4 }).rotateY(Math.PI / 4), fade('#61739c', '#43527a', h + 1.4, h + .6), { at: [0, h + .68, 0], scale: [1.16, 1, .94] })
  room.add(ball(.2), '#ff4f52', { at: [0, h + .36, d / 2 + .16] }, surface.gem).add(rod(.13, .1, 14), '#5b5870', { at: [0, h + .36, d / 2 + .05], turn: [Math.PI / 2, 0, 0] })
  room.add(box(1.9, .8, .7), '#a7784f', { at: [.5, .55, -.5] }).add(box(2, .07, .8), '#c99566', { at: [.5, .98, -.5] })
  room.add(box(.5, .34, .05), '#3a3a50', { at: [.9, 1.22, -.55] }).add(box(1.5, .95, .05), '#fffdf4', { at: [.5, 2, -d / 2 + .24] })
  for (const [x, y, c] of [[.1, 2.1, '#ff9d8a'], [.5, 1.9, '#8cc7ea'], [.9, 2.1, '#ffd35a']] as const) room.add(box(.3, .4, .06), c, { at: [x, y, -d / 2 + .26] })
  for (const x of [-.72, .72, 2]) art.add(box(.08, h - .5, .08), '#6d6a80', { at: [x, (h - .5) / 2 + .1, d / 2] })
  art.add(box(2.8, .08, .08), '#6d6a80', { at: [.64, h - .48, d / 2] })
  group.add(stand(art, .011))
  group.add(stand(room, .009))
  const name = board(1.9, .56, lettering('交番', { bg: '#2a3a7a', fg: '#ffffff', small: 'KOBAN' }), 220)
  name.position.set(-1.05, h + .2, d / 2 + .02)
  const map = board(.9, 1.1, (pen, pw, ph) => {
    pen.fillStyle = '#fffef6'; pen.fillRect(0, 0, pw, ph); pen.fillStyle = '#2a3a7a'; pen.font = `700 ${ph * .1}px ${fonts.gothic}`; pen.textAlign = 'center'; pen.fillText('ご案内図', pw / 2, ph * .12)
    pen.strokeStyle = '#c9d6e6'; pen.lineWidth = 9; for (const y of [.35, .6, .82]) { pen.beginPath(); pen.moveTo(10, ph * y); pen.lineTo(pw - 10, ph * (y - .05)); pen.stroke() }
    for (const x of [.3, .68]) { pen.beginPath(); pen.moveTo(pw * x, ph * .2); pen.lineTo(pw * (x + .04), ph * .95); pen.stroke() }
    pen.fillStyle = '#e0533d'; pen.beginPath(); pen.arc(pw * .5, ph * .58, 9, 0, 7); pen.fill()
  }, 200)
  map.position.set(-1.55, 1.6, d / 2 + .02)
  const pane = new Mesh(new PlaneGeometry(1.25, 2.3), glass)
  pane.position.set(1.36, 1.3, d / 2 + .02); pane.renderOrder = 2
  group.add(name, map, pane)
  return group
}

export interface Block { w: number; h: number; d?: number; wall: [string, string]; style: 'mansion' | 'office' | 'tile'; seed: number; shop?: { text: string; bg: string; fg: string; awning: [string, string]; font?: string } }
/** A town house with a shop on the ground floor. */
export function block({ w, h, d = 5, wall, style, seed, shop }: Block, glass: MeshBasicMaterial) {
  const group = new Group(), art = new Sculpt(), room = new Sculpt(), random = scatter(seed)
  const base = 3.1, floor = 2.35, f = d / 2
  art.add(box(w, h - base, d), fade(wall[0], wall[1], h, base), { at: [0, base + (h - base) / 2, 0] })
  art.add(box(w + .14, .22, d + .14), '#d6d0de', { at: [0, base, 0] }).add(box(w + .2, .26, d + .2), wall[0], { at: [0, h, 0] })
  for (const s of [-1, 1]) art.add(box(w, .5, .1), wall[1], { at: [0, h + .3, s * (f - .05)] }).add(box(.1, .5, d), wall[1], { at: [s * (w / 2 - .05), h + .3, 0] })
  const lit = (): [Sculpt, Paint] => random() < .22 ? [room, random() < .5 ? '#ffe3a0' : '#fff0c8'] : [art, '#b4d6ef']
  const light = (shape: BoxGeometry, at: P3) => { const [into, paint] = lit(); into.add(shape, paint, { at }, surface.gem) }
  const floors = Math.floor((h - base - .3) / floor)
  for (let j = 0; j < floors; j++) {
    const y = base + .28 + j * floor
    if (style === 'office') {
      const n = Math.round(w / 1.15)
      art.add(box(w - .5, 1.5, .08), '#5f7ba6', { at: [0, y + 1.05, f + .01] })
      for (let i = 0; i < n; i++) light(box((w - .7) / n - .09, 1.36, .06), [(i - (n - 1) / 2) * (w - .6) / n, y + 1.05, f + .05])
      art.add(box(w - .3, .12, .22), '#f6f3fa', { at: [0, y + .2, f + .08] })
    } else if (style === 'mansion') {
      const n = w > 6 ? 2 : 1, cell = (w - .5) / n
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * cell
        art.add(box(cell - .2, 1.85, .05), '#5c6079', { at: [x, y + 1.02, f + .01] })
        for (const s of [-1, 1]) light(box(cell * .36, 1.66, .05), [x + s * cell * .2 - .12, y + .98, f + .05])
        art.add(box(cell - .1, .12, .95), '#e9e4ee', { at: [x, y, f + .45] })
        art.add(box(cell - .1, .07, .07), '#fbf9ff', { at: [x, y + .95, f + .88] })
        for (let k = 0; k <= cell / .2 - 1; k++) art.add(box(.035, .86, .035), '#f2eef7', { at: [x - cell / 2 + .15 + k * .2, y + .5, f + .88] })
        for (const s of [-1, 1]) art.add(box(.07, 2.1, .9), wall[1], { at: [x + s * (cell / 2 - .03), y + 1.05, f + .45] })
        if (random() < .7) art.add(box(.62, .5, .3), '#f8f6fa', { at: [x + cell * .28, y + .32, f + .4] }).add(rod(.17, .04, 16), '#8a8798', { at: [x + cell * .22, y + .32, f + .56], turn: [Math.PI / 2, 0, 0] })
        if (random() < .62) {
          art.add(rod(.018, cell - .4, 6), '#c9c5d4', { at: [x, y + 1.72, f + .72], turn: [0, 0, Math.PI / 2] })
          for (let k = 0; k < 4; k++) art.add(ball(.15 + random() * .07, .25 + random() * .1, .025, 5, 10), ['#ffffff', '#8fc4f0', '#ffc2cf', '#ffe08a', '#b9e3c6'][Math.floor(random() * 5)], { at: [x - cell * .3 + k * cell * .2, y + 1.42, f + .72] })
        } else if (random() < .6) for (let k = 0; k < 4; k++) art.add(ball(.14, .13, .12, 2, 8), k % 2 ? '#5fae62' : '#ff9ab0', { at: [x - cell * .32 + k * .22, y + 1.02, f + .84] })
      }
    } else {
      const n = Math.max(2, Math.round(w / 2.1))
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * (w - .5) / n
        art.add(box(1.34, 1.34, .08), '#f4f1f7', { at: [x, y + 1.1, f + .02] })
        for (const s of [-1, 1]) light(box(.55, 1.16, .05), [x + s * .3, y + 1.1, f + .07])
        art.add(box(1.5, .1, .24), '#dcd6e3', { at: [x, y + .38, f + .1] })
        if (random() < .45) art.add(box(.7, .5, .32), '#f8f6fa', { at: [x, y + .12, f + .18] }).add(rod(.17, .04, 16), '#8a8798', { at: [x - .1, y + .12, f + .35], turn: [Math.PI / 2, 0, 0] })
      }
      for (let y2 = base + .3; y2 < h; y2 += .34) art.add(box(w + .02, .02, .02), wall[1], { at: [0, y2, f + .005] })
    }
  }
  art.add(rod(.05, h - .4, 8), '#cfc9d8', { at: [w / 2 - .16, h / 2, f + .07] })
  art.add(turned([[0, .62], [.5, .55], [.62, .4], [.62, -.5], [0, -.5]], { segments: 18 }), '#eceaf2', { at: [-w * .2, h + 1.15, -.6] })
  for (const [x, z] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) art.add(rod(.05, .7, 6), '#a7a3b5', { at: [-w * .2 + x, h + .4, -.6 + z] })
  art.add(rod(.025, 2.2, 6), '#8f8ca0', { at: [w * .28, h + 1.1, -.4] })
  for (const k of [0, 1, 2]) art.add(rod(.018, .8 - k * .2, 6), '#8f8ca0', { at: [w * .28, h + 1.5 + k * .25, -.4], turn: [0, 0, Math.PI / 2] })
  art.add(box(w, .14, d + .5), '#c6c2ce', { at: [0, .07, .2] })
  for (const s of [-1, 1]) art.add(box(.5, base, d), wall[1], { at: [s * (w / 2 - .25), base / 2, 0] })
  room.add(box(w - .9, base - .3, d - 1.4), '#fff3d4', { at: [0, base / 2, -.7] })
  const inside = w - 1
  shelf(room, -inside * .25, f - .55, inside * .4, 3, random)
  shelf(room, inside * .28, f - .55, inside * .34, 2, random)
  art.add(box(inside, .5, .2), wall[1], { at: [0, base - .25, f - .1] })
  for (const x of [-inside / 2, -inside * .02, inside * .02 + .95, inside / 2]) art.add(box(.08, 2.5, .08), '#5b5870', { at: [x, 1.35, f - .05] })
  group.add(stand(art, .011))
  group.add(stand(room, .009))
  const pane = new Mesh(new PlaneGeometry(inside, 2.4), glass)
  pane.position.set(0, 1.36, f - .02); pane.renderOrder = 2
  group.add(pane)
  if (shop) {
    const canopy = new Sculpt()
    const n = Math.round(w / .5)
    for (let i = 0; i < n; i++) {
      canopy.add(box(w / n, .05, 1.05), shop.awning[i % 2], { at: [(i - (n - 1) / 2) * w / n, 2.5, f + .48], turn: [.36, 0, 0] })
      canopy.add(ball(w / n / 2, .13, .03, 2.6, 12), shop.awning[i % 2], { at: [(i - (n - 1) / 2) * w / n, 2.28, f + .98] })
    }
    group.add(stand(canopy, .009))
    const name = board(w * .8, .62, lettering(shop.text, { bg: shop.bg, fg: shop.fg, font: shop.font }))
    name.position.set(0, base + .05, f + .12)
    group.add(name)
  }
  return group
}

export function station(glass: MeshBasicMaterial) {
  const group = new Group(), art = new Sculpt(), room = new Sculpt()
  const w = 15, h = 4.4, d = 5
  const brick: Paint = (p, c) => c.set(Math.abs(((p.y * 5.2) % 1) - .5) > .44 ? '#c98a6c' : '#b96a50')
  art.add(box(w, .2, d + 2.4), '#cfcad6', { at: [0, .1, .8] })
  for (const s of [-1, 1]) {
    art.add(new BoxGeometry(4.4, h, d, 1, 60, 1), brick, { at: [s * 5.2, h / 2, 0] })
    for (const x of [-1.2, 0, 1.2]) {
      art.add(box(.8, 1.7, .1), '#fff6e6', { at: [s * 5.2 + x, 2, d / 2 + .02] }).add(new CylinderGeometry(.4, .4, .1, 20, 1, false, 0, Math.PI), '#fff6e6', { at: [s * 5.2 + x, 2.85, d / 2 + .02], turn: [Math.PI / 2, 0, 0], scale: 1 })
      art.add(box(.6, 1.6, .1), fade('#e2f5ff', '#8dbbe0', 2.8, 1.2), { at: [s * 5.2 + x, 2, d / 2 + .05] }, surface.gem)
      art.add(box(.05, 1.6, .1), '#fff6e6', { at: [s * 5.2 + x, 2, d / 2 + .08] })
    }
    art.add(box(4.7, .26, d + .3), '#fff6e6', { at: [s * 5.2, h, 0] })
  }
  art.add(box(6.2, 1.5, d), fade('#fffaf0', '#eadfce', h + .6, h - 1), { at: [0, h - .5, 0] })
  room.add(box(6.2, h, .3), '#f6ead6', { at: [0, h / 2, -d / 2 + .2] })
  for (const x of [-2.9, -1, 1, 2.9]) art.add(box(.3, h - 1.1, .34), '#fff6e6', { at: [x, (h - 1.1) / 2, d / 2 - .2] })
  for (const x of [-1.9, -.65, .65, 1.9]) art.add(ball(.16, .5, .62, 6, 16), '#dfe5ee', { at: [x, .62, .2] }).add(box(.2, .03, .34), '#3fb6e8', { at: [x, 1.13, .44] }, surface.gem)
  for (const x of [-1.28, 0, 1.28]) art.add(box(.5, .3, .06), '#3ecf7a', { at: [x, 2.2, .2] }, surface.gem)
  art.add(box(5.6, .34, .3), '#4a5068', { at: [0, 2.58, .2] })
  art.add(turned([[0, 2.1], [1.1, 1.2], [2.5, .05], [2.42, -.08], [0, -.08]], { segments: 4 }).rotateY(Math.PI / 4), fade('#5a8f8a', '#35645f', h + 2.6, h), { at: [0, h + .3, 0], scale: [1.9, 1, 1.4] })
  room.add(ball(.66, .66, .16, 2, 30), '#fffdf4', { at: [0, h + .62, d / 2 + .12] }).add(new TorusGeometry(.66, .07, 8, 36), '#d8a24a', { at: [0, h + .62, d / 2 + .16] }, surface.gem)
  for (let i = 0; i < 12; i++) art.add(ball(.03), '#3a3348', { at: [Math.sin(i * Math.PI / 6) * .52, h + .62 + Math.cos(i * Math.PI / 6) * .52, d / 2 + .28] })
  art.add(box(.05, .36, .03), '#3a3348', { at: [.1, h + .76, d / 2 + .3], turn: [0, 0, -.6] }).add(box(.04, .46, .03), '#c8343f', { at: [-.18, h + .74, d / 2 + .3], turn: [0, 0, .95] })
  for (const s of [-1, 1]) art.add(turned([[0, 1], [1.2, .5], [2.9, .0], [2.8, -.08], [0, -.08]], { segments: 4 }).rotateY(Math.PI / 4), fade('#5a8f8a', '#35645f', h + 1.2, h), { at: [s * 5.2, h + .16, 0], scale: [1.16, 1, 1.28] })
  group.add(stand(art, .012))
  group.add(stand(room, .009))
  const name = board(4.4, .84, lettering('ひばり駅', { bg: '#1e6a5c', fg: '#ffffff', small: 'Hibari Station' }), 130)
  name.position.set(0, h - .68, d / 2 + .03)
  group.add(name)
  for (const s of [-1, 1]) {
    const pane = new Mesh(new PlaneGeometry(1.6, 2.9), glass)
    pane.position.set(s * 1.95, 1.65, d / 2 - .2); pane.renderOrder = 2
    group.add(pane)
  }
  const gates = board(3, .28, lettering('きっぷうりば　　改札口', { bg: '#ffd94a', fg: '#2b2a3a', font: fonts.gothic, size: .7 }), 180)
  gates.position.set(0, 2.58, .37)
  group.add(gates)
  return group
}
