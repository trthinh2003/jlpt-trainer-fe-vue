import { CylinderGeometry, TorusGeometry } from 'three'
import { box, rod } from './kit'
import { scatter } from '@/shared/engine/scenery'
import { ball, fade, lock, Sculpt, surface, turned, type P3 } from '@/shared/engine/sculpt'

export const interior = ['#ff6f87', '#ffd35a', '#59c9a5', '#7aa7ff', '#ff9d5c', '#f7f2f7', '#b58be8']

export function pole(art: Sculpt, x: number, z: number, inward: number) {
  art.add(new CylinderGeometry(.11, .16, 8.4, 14), fade('#c9c3cb', '#a39ca9', 8, 0), { at: [x, 4.2, z] })
  for (let i = 0; i < 5; i++) art.add(rod(.022, .34, 6), '#8b8794', { at: [x, 2.6 + i * .5, z], turn: [0, 0, Math.PI / 2] })
  for (const y of [7.1, 7.8]) {
    art.add(box(1.7, .1, .1), '#8b8794', { at: [x, y, z] })
    for (const dx of [-.72, -.3, .3, .72]) art.add(ball(.055, .09, .055, 2.5, 10), '#fffaf0', { at: [x + dx, y + .13, z] })
  }
  art.add(turned([[0, .44], [.25, .4], [.27, .3], [.27, -.36], [0, -.4]], { segments: 18 }), '#b9b4c2', { at: [x + inward * .42, 6.2, z] })
  for (const dx of [-.1, .1]) art.add(rod(.03, .2, 8), '#fffaf0', { at: [x + inward * .42 + dx, 6.72, z] })
  art.add(lock([[x, 5.3, z], [x + inward * .5, 5.5, z], [x + inward * .95, 5.46, z]], [.035, .03], { flat: 1, sides: 7 }), '#8b8794')
  art.add(ball(.28, .08, .13, 3, 16), '#fff8de', { at: [x + inward * 1.1, 5.41, z] }, surface.gem)
  for (let i = 0; i < 6; i++) art.add(new CylinderGeometry(.166, .168, .14, 14), i % 2 ? '#2b2a3a' : '#ffd23e', { at: [x, .5 + i * .14, z] })
}

export function wire(art: Sculpt, from: P3, to: P3, sag: number) {
  const mid = (k: number): P3 => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k - sag * 4 * k * (1 - k), from[2] + (to[2] - from[2]) * k]
  art.add(lock([from, mid(.25), mid(.5), mid(.75), to], [.014, .014], { flat: 1, steps: 16, sides: 4 }), '#4a4658')
}

export function vending(body: string, seed: number) {
  const art = new Sculpt(), random = scatter(seed)
  art.add(box(1.15, 2.1, .8), body, { at: [0, 1.12, 0] }).add(box(1.05, .07, .7), '#3a3a4c', { at: [0, .05, 0] })
  art.add(box(1, 1.16, .05), '#eefaff', { at: [0, 1.5, .4] })
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
    const c = interior[Math.floor(random() * 7)], x = (i - 2.5) * .155, y = 1.86 - r * .36
    art.add(new CylinderGeometry(.048, .052, .2, 12), c, { at: [x, y, .46] }, surface.gem).add(new CylinderGeometry(.024, .046, .05, 12), '#ffffff', { at: [x, y + .12, .46] })
    art.add(box(.11, .035, .02), r < 2 ? '#3f7fe0' : '#e0533d', { at: [x, y - .15, .435] })
  }
  art.add(box(.9, .3, .04), '#2e2c3c', { at: [0, .42, .41] }).add(box(.84, .24, .03), '#56536a', { at: [0, .42, .44] })
  art.add(box(.2, .3, .03), '#d9d5e0', { at: [.36, .78, .42] }).add(box(.08, .02, .03), '#2e2c3c', { at: [.36, .84, .44] }).add(ball(.03), '#ffd35a', { at: [.36, .74, .44] })
  return art
}

export function bicycle(color: string) {
  const art = new Sculpt(), steel = '#d9d6e2'
  for (const x of [-.48, .48]) {
    art.add(new TorusGeometry(.3, .026, 8, 32), '#2c2937', { at: [x, .33, 0] }).add(new TorusGeometry(.27, .01, 6, 32), steel, { at: [x, .33, 0] })
    for (let i = 0; i < 8; i++) art.add(box(.52, .006, .006), steel, { at: [x, .33, 0], turn: [0, 0, i * Math.PI / 8] })
  }
  const tube = (a: P3, b: P3, r = .022) => art.add(lock([a, b], [r, r], { flat: 1, steps: 3, sides: 8 }), color)
  tube([-.48, .33, 0], [-.05, .32, 0]); tube([-.05, .32, 0], [.36, .72, 0]); tube([-.05, .32, 0], [-.18, .78, 0]); tube([-.16, .68, 0], [.35, .78, 0]); tube([-.48, .33, 0], [-.17, .7, 0], .016); tube([.48, .33, 0], [.34, .86, 0])
  art.add(lock([[.34, .86, 0], [.32, .98, 0], [.24, 1, .2]], [.018, .018], { flat: 1, sides: 7 }), steel).add(lock([[.34, .86, 0], [.32, .98, 0], [.24, 1, -.2]], [.018, .018], { flat: 1, sides: 7 }), steel)
  art.add(ball(.13, .045, .075, 2.6, 16), '#3a2c34', { at: [-.2, .84, 0] })
  art.add(box(.26, .2, .28), '#b99468', { at: [.56, .84, 0] }).add(box(.22, .02, .24), '#8a6a45', { at: [.56, .945, 0] })
  return art
}

export function postbox() {
  const art = new Sculpt()
  art.add(box(.5, .16, .42), '#8c2a2e', { at: [0, .1, 0] }).add(box(.12, .7, .12), '#c8343f', { at: [0, .45, 0] })
  art.add(ball(.34, .42, .28, 8, 22), fade('#f0505a', '#cf2f3d', 1.5, .8), { at: [0, 1.1, 0] }, surface.gem)
  art.add(box(.4, .05, .04), '#3a1c22', { at: [0, 1.28, .27] }).add(box(.36, .2, .03), '#fffaf4', { at: [0, 1.02, .28] })
  for (const y of [1.07, 1.02]) art.add(box(.14, .02, .01), '#e0353f', { at: [0, y, .3] })
  art.add(box(.02, .07, .01), '#e0353f', { at: [0, .985, .3] })
  return art
}

export function signal(art: Sculpt, x: number, z: number, side: number) {
  art.add(new CylinderGeometry(.08, .1, 5.2, 12), '#bdb8c8', { at: [x, 2.6, z] })
  art.add(lock([[x, 4.9, z], [x + side * 1, 5.05, z], [x + side * 2, 5.05, z]], [.05, .04], { flat: 1, sides: 8 }), '#bdb8c8')
  art.add(box(1.25, .42, .2), '#4b4f66', { at: [x + side * 2.1, 4.8, z] })
  for (const [i, c] of ['#39c98b', '#6b5a33', '#6b3338'].entries()) art.add(ball(.14, .14, .06), c, { at: [x + side * 2.1 + (i - 1) * .37, 4.8, z + .12] }, surface.gem)
  art.add(box(.34, .62, .22), '#4b4f66', { at: [x, 2.7, z + .14] }).add(box(.24, .24, .04), '#6b3338', { at: [x, 2.85, z + .27] }).add(box(.24, .24, .04), '#47d99a', { at: [x, 2.56, z + .27] }, surface.gem)
}

export function mirrorPost(art: Sculpt, x: number, z: number) {
  art.add(rod(.05, 2.9, 10), '#ff8a3c', { at: [x, 1.45, z] })
  art.add(ball(.42, .42, .08, 2, 28), '#ff8a3c', { at: [x, 2.95, z] }).add(ball(.35, .35, .1, 2, 28), fade('#e9f7ff', '#8fb3cc', 3.2, 2.7), { at: [x, 2.95, z + .03] }, surface.gem)
}

export function cone(art: Sculpt, x: number, z: number) {
  art.add(box(.36, .04, .36), '#d9532c', { at: [x, .02, z] }).add(new CylinderGeometry(.035, .14, .56, 16), (p, c) => c.set(p.y > .22 && p.y < .36 ? '#ffffff' : '#ff6a35'), { at: [x, .3, z] })
}

export function flowerPot(seed: number, flower: string) {
  const art = new Sculpt().add(turned([[.26, .36], [.3, .34], [.2, 0], [0, 0]], { segments: 18 }), '#c77a5c')
  for (let i = 0; i < 12; i++) art.add(ball(.13, .12, .13, 2, 9), i % 3 ? '#5fae62' : flower, { at: [Math.cos(i * 2.4 + seed) * .18, .46 + (i % 4) * .08, Math.sin(i * 2.4 + seed) * .18] })
  return art
}

/** Stands in front of a shop with the menu of the day. */
export function easel() {
  const art = new Sculpt().add(box(.66, .96, .05), '#a5784f', { at: [0, .52, 0], turn: [-.12, 0, 0] })
  for (const x of [-.28, .28]) art.add(box(.05, .9, .05), '#8a6240', { at: [x, .45, -.24], turn: [.2, 0, 0] })
  return art
}
