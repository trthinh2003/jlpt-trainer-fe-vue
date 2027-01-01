import { Mesh, MeshBasicMaterial, PlaneGeometry, type Scene } from 'three'
import { scatter } from '@/shared/engine/scenery'
import { ball, fade, lock, turned, type Place, type Sculpt } from '@/shared/engine/sculpt'
import { box, rod } from './kit'
import { painted } from './signs'
import { printLeaf } from './templeAutumn'

function bridge(art: Sculpt) {
  const red = '#ee301d', dark = '#741b2b', x = -8.24
  for (let i = -12; i <= 12; i++) {
    const t = i / 12, z = -4 + t * 4.3, y = .24 + .91 * (1 - t * t), turn = Math.atan(.423 * t)
    art.add(box(1.63, .15, .355 / Math.cos(turn)), '#c45529', { at: [x, y, z], turn: [turn, 0, 0] })
    for (const s of [-1, 1]) {
      const u = x + s * .76
      for (const h of [-.116, .367, .852]) art.add(box(.133, h < 0 ? .22 : .097, .38 / Math.cos(turn)), h < 0 ? dark : red, { at: [u, y + h, z], turn: [turn, 0, 0] })
      if (i % 3) continue
      art.add(box(.133, 1.23, .132), red, { at: [u, y + .35, z] })
      art.add(rod(.103, .091), dark, { at: [u, y + .99, z] })
      art.add(ball(.086, .115, .086, 2, 8), '#ffb034', { at: [u, y + 1.096, z] })
    }
  }
}

export function pond(scene: Scene, art: Sculpt) {
  const random = scatter(77)
  const map = painted(8, 9, (p, w, h) => {
    const water = p.createLinearGradient(0, 0, w, 0)
    for (const [t, ink] of [[0, '#357478'], [.52, '#235262'], [.67, '#429599'], [.88, '#79cebd'], [1, '#36777e']] as const) water.addColorStop(t, ink)
    p.fillStyle = water; p.fillRect(0, 0, w, h)
    for (let i = 0; i < 970; i++) {
      const x = random() * w, y = random() * h
      p.fillStyle = ['#ffe79773', '#a5ffe65a', '#1641542e'][i % 3]
      p.fillRect(x, y, 2 + random() * 4, 6 + random() * 41)
      if (i % 7 === 0) printLeaf(p, x, y, random() * 8 + 4, i, i % 2 ? '#f76429' : '#ffbf4a')
    }
    for (const [u, v, angle] of [[.86, .39, .2], [.79, .49, -.54], [.83, .72, .8], [.66, .26, 1.14], [.89, .63, 2.7]]) {
      p.save(); p.translate(u * w, v * h); p.rotate(angle)
      p.strokeStyle = '#cef8da96'; p.lineWidth = 2
      for (const r of [39, 52]) {
        p.beginPath(); p.arc(0, -12, r, 3.73, 5.9); p.stroke()
      }
      const oval = (x: number, y: number, a: number, b: number, r: number, dye: string) => {
        p.fillStyle = dye; p.beginPath(); p.ellipse(x, y, a, b, r, 0, 7); p.fill()
      }
      oval(-6, 8, 13, 32, .02, '#13294c77')
      for (const s of [-1, 1]) {
        oval(13 * s, 0, 5, 11, -.83 * s, '#fff3c9')
        oval(6 * s, 37, 4, 12, -.53 * s, '#ff772c')
      }
      oval(0, -6, 12, 29, 0, '#fff9df')
      oval(0, 17, 7, 16, 0, '#fff9df')
      oval(-2, -22, 8, 9, .4, '#ff4c16')
      oval(5, -3, 7, 13, -.4, '#ff4c16')
      oval(-3, 14, 5, 7, 0, '#ff7a1c')
      for (const s of [-1, 1]) oval(8 * s, -23, 2, 2, 0, '#461e27')
      p.restore()
    }
  }, 112)
  const water = new Mesh(new PlaneGeometry(8, 9).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map }))
  water.position.set(-8.26, .031, -4)
  scene.add(water)
  for (const s of [-1, 1]) for (let i = 0; i <= 15; i++) {
    const rock = (x: number, z: number) => {
      const r = .33 + random() * .26
      art.add(ball(r, r * (.52 + random() * .42), r * 1.07, 3, 8), fade('#acaa84', '#625b68', .37, .07), { at: [x, .04, z], turn: [.15, i, .1] })
    }
    rock(-8.26 + 4 * s, -8.48 + i * .6)
    rock(-12.26 + .53 * i, -4 + s * 4.5)
  }
  bridge(art)
  art.add(lock([[-4.84, 1.34, -6.71], [-4.72, 1.91, -6.39], [-4.34, 2.05, -5.97], [-4.41, 2.42, -5.24]], [.159, .092, .056, .019], { flat: 1 }), '#593030')
  art.add(lock([[-4.34, 2.05, -5.97], [-4.14, 2.15, -5.76], [-4.06, 2.22, -5.74]], [.047, .026, .012], { flat: 1 }), '#593030')
  const hat: Place = { at: [-4.17, 2.13, -5.78], turn: [.54, .34, -.62] }
  art.add(turned([[0, .257], [.198, .229], [.283, .125], [.294, .01], [.421, -.036], [.417, -.062], [.263, -.028], [.15, .163], [0, .17]]), '#ffcc26', hat)
  art.add(turned([[.286, .104], [.301, .026]]), '#2e4c70', hat)
}
