import type { Scene } from 'three'
import { ball, fade, type Sculpt, turned } from '@/shared/engine/sculpt'
import { box, rod, stand } from './kit'
import type { Solid } from './plan'
import { vending } from './props'
import { board, fonts, lettering } from './signs'

const half = Math.PI / 2, white = '#fffae8', teak = '#a35331', red = '#ce3942', green = '#13736b'

export function shop(scene: Scene, art: Sculpt, solids: Solid[]) {
  const sign = (x: number, y: number, z: number, w: number, h: number, text: string, bg: string, fg: string) => {
    const face = board(w, h, lettering(text, { bg, fg, font: fonts.gothic, weight: 900 }), Math.max(150, 50 / h))
    face.rotation.y = half
    face.position.set(x, y, z)
    scene.add(face)
  }
  const tea = (x: number, y: number, z: number, light: boolean) => {
    art.add(turned([[0, .31], [.034, .3], [.037, .27], [.057, .228], [.057, .02], [.041, 0], [0, 0]], { segments: 10 }), '#aeae3b', { at: [x, y, z] })
    art.add(rod(.059, .162), light ? '#e2f18a' : '#388952', { at: [x, y + .134, z] })
    art.add(rod(.038, .038), green, { at: [x, y + .301, z] })
    art.add(ball(.008, .047, .022, 2, 7), white, { at: [x + .055, y + .138, z], turn: [.46, 0, 0] })
  }
  solids.push([-6, -2.66, -1.58, 1.23], [-6, -3.62, 1.23, 2.68])
  art.add(box(.22, 2.84, 4.17), '#7e3731', { at: [-4.24, 1.42, .55] })
  for (const z of [-1.48, 2.58]) art.add(box(.34, 2.83, .18), teak, { at: [-3.95, 1.42, z] })
  art.add(box(1.94, .37, 4.37), red, { at: [-3.39, 2.69, .55] })
  art.add(box(1.99, .098, 4.44), '#ffc761', { at: [-3.39, 2.93, .55] })
  art.add(box(1.9, .085, 4.37), white, { at: [-3.39, 2.49, .55] })
  sign(-2.41, 2.69, .55, 4.32, .365, '駅弁　・　売店　・　お茶', red, white)
  const blade = board(.59, 1.08, lettering('売店', { vertical: true, bg: red, fg: white, font: fonts.gothic, weight: 900 }))
  blade.position.set(-2.14, 2.39, 2.809)
  scene.add(blade)
  art.add(box(.69, 1.16, .136), white, { at: [-2.14, 2.39, 2.73] })
  for (let j = 0; j < 3; j++) {
    const y = .81 + .51 * j
    art.add(box(.25, .073, 3.83), '#e8a460', { at: [-4.09, y, .55] })
    for (let i = 0; i < 18; i++) {
      const z = -1.22 + .205 * i
      if (i < 6) tea(-4.045, y + .04, z, !!(i % 2))
      else {
        const dye = ['#fe994a', '#ffd764', '#87c9b5', '#dd6551'][Math.floor(i / 3 + j) % 4]
        art.add(box(.15, .33, .18), dye, { at: [-4.06, y + .197, z] })
        art.add(box(.025, .109, .161), white, { at: [-3.99, y + .225, z] })
      }
    }
  }
  art.add(box(.46, .79, 2.73), '#c46b40', { at: [-2.93, .395, -.16] })
  for (let i = 0; i < 22; i++) art.add(box(.034, .75, .078), '#ed9654', { at: [-2.69, .39, -1.46 + i * .123] })
  art.add(box(.58, .081, 2.8), '#ffcd80', { at: [-2.94, .818, -.16] })
  sign(-2.656, .5, -.27, 1.22, .34, 'お弁当', white, red)
  for (let i = 0; i < 3; i++) tea(-2.9, .86, .145 + .132 * i, i === 0)
  for (let i = 0; i < 3; i++) {
    const z = -.87 + .37 * i
    for (let j = 0; j < 2; j++) {
      art.add(box(.41, .077, .33), '#442735', { at: [-2.93, .9 + j * .1, z] })
      art.add(box(.42, .029, .345), red, { at: [-2.93, .946 + j * .1, z] })
    }
    art.add(ball(.111, .032, .14, 4, 10), white, { at: [-2.87, 1.07, z] })
    art.add(ball(.03, .019, .03, 2, 8), red, { at: [-2.86, 1.105, z] })
    for (let k = 0; k < 3; k++) art.add(ball(.06, .043, .044, 3, 9), ['#ffb13b', '#83ad46', '#af5632'][k], { at: [-3.052, 1.079, z - .09 + .09 * k] })
  }
  for (let i = 0; i < 3; i++) {
    const y = .99 + i * .294
    art.add(box(.29, .084, .41), teak, { at: [-2.89, y, -1.292] })
    art.add(box(.17, .28, .356), '#efe8d6', { at: [-2.94, y + .14, -1.292] })
    sign(-2.852, y + .21, -1.292, .34, .089, 'さくら新聞', white, '#29253d')
    for (let j = 0; j < 4; j++) art.add(box(.01, .01, .293), '#7a7980', { at: [-2.854, y + .07 + j * .023, -1.29] })
  }
  for (const [i, color] of ['#e9413e', '#457ec8'].entries()) {
    const unit = stand(vending(color, 68 + i), .006)
    unit.rotation.y = half; unit.position.set(-3.88, 0, 8.54 + i * 1.2)
    scene.add(unit)
  }
  solids.push([-6, -3.36, 7.91, 10.38])
  for (const [i, label] of ['缶', 'びん', 'ペットボトル'].entries()) {
    const z = 10.87 + .613 * i, color = ['#2973c0', green, '#e1843f'][i]
    art.add(box(.54, 1, .57), fade('#f7faf8', '#b0bfd0', 1, 0), { at: [-3.95, .52, z] })
    art.add(box(.57, .119, .59), color, { at: [-3.95, 1.01, z] })
    art.add(rod(.115, .025, 16), '#293346', { at: [-3.95, 1.071, z] })
    sign(-3.671, .77, z, .54, .14, label, color, white)
  }
  solids.push([-6, -3.62, 10.45, 12.42])
}
