import { Color, Mesh, type Scene, ShapeGeometry } from 'three'
import { scatter } from '@/shared/engine/scenery'
import { ball, fade, Sculpt, turned, type P3 } from '@/shared/engine/sculpt'
import { box, rod, sceneInk } from './kit'
import type { Solid, Stage } from './plan'
import { board, fonts, lettering } from './signs'
import { afternoon, drifting, mapleLeaf, paving } from './templeAutumn'
import { gate } from './templeGate'
import { grove, trees } from './templeGrove'
import { pond } from './templePond'
import { teahouse } from './templeTea'

function lantern(art: Sculpt, x: number, y: number, z: number) {
  const at: P3 = [x, y, z], rock = '#878084'
  art.add(turned([[0, 1.14], [.391, 1.14], [.389, 1.06], [.184, .937], [.127, .82], [.14, .32], [.328, .2], [.38, .09], [.39, 0]], { segments: 8 }), fade('#b6ab95', '#615864', y + 1.11, y), { at })
  art.add(box(.407, .414, .407), '#ffd581', { at: [x, y + 1.318, z] })
  for (const i of [-1, 1]) for (const j of [-1, 1])
    art.add(box(.094, .441, .094), rock, { at: [x + i * .207, y + 1.33, z + j * .207] })
  art.add(turned([[0, 1.99], [.086, 1.89], [.054, 1.811], [.19, 1.728], [.493, 1.592], [.479, 1.521], [.14, 1.491]], { segments: 8, square: 4 }), fade('#9ea45c', '#696171', y + 1.75, y + 1.521), { at })
}

function borders(art: Sculpt, solids: Solid[]) {
  const random = scatter(622)
  for (const s of [-1, 1]) {
    solids.push(s < 0 ? [-9, -4.01, -24, 20] : [4.01, 9, -24, 20])
    for (let i = 0; i < 42; i++) {
      const z = 17.5 - i, x = s * 4.45
      if (s < 0 && z > -9 && z < 11 || s > 0 && z > -11 && z < -8) continue
      const layers = z < -19 ? 5 : s < 0 && z < -12 ? 1 : z < -12 ? 3 : z < -4 ? 2 : 1, y = layers * .286
      for (let j = 0; j < layers; j++) {
        art.add(ball(.413, .176, .517, 5, 8), ['#928184', '#ae9582', '#786b73'][Math.floor(random() * 3)], { at: [x, .119 + j * .286, z + j % 2 * .14], turn: [random() * .11, random() * .09, 0] })
      }
      if (z < -18 || s < 0 && z < -12) continue
      art.add(rod(.062, .97, 7), '#ae7738', { at: [x, y + .417, z] })
      for (const h of [.24, .731]) {
        art.add(rod(.048, 1.011, 7), '#d7aa51', { at: [x - .077 * s, y + h, z], turn: [1.57, 0, 0] })
        art.add(rod(.072, .112, 7), '#523030', { at: [x, y + h, z] })
      }
    }
    for (const z of s > 0 ? [10.6, 4.4, -2.5, -7.3, -12, -18.5] : [11.4, .8, -9.46, -11.16, -18.5]) {
      lantern(art, s * 3.8, 0, z)
      solids.push(s < 0 ? [-4.22, -3.42, z - .39, z + .39] : [3.42, 4.22, z - .39, z + .39])
    }
    for (let i = 0; i < 3; i++) lantern(art, s * 4.38, .19 + .657 * i, -20.1 - i * 1.544)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i - 5.5) * .292, x = -6.21 + 2.05 * Math.cos(a), z = -14.67 + 2.05 * Math.sin(a)
    art.add(rod(.058, .871, 8), '#b77f42', { at: [x, .43, z] })
    for (const y of [.29, .69]) {
      art.add(rod(.067, .134, 8), '#543236', { at: [x, y, z] })
      art.add(rod(.046, .637, 8).rotateX(1.57).rotateY(-a), '#e2ba66', { at: [x, y, z] })
    }
  }
}

function gardenSteps(art: Sculpt) {
  const random = scatter(912)
  for (let i = 0; i < 7; i++) {
    const y = .16 * (i + 1), x = 4.19 + i * .358
    art.add(box(.368, y, 3.11), '#aaa09a', { at: [x, y / 2, -9.47] })
    art.add(box(.374, .039, 3.11), '#d7bda0', { at: [x, y, -9.47] })
  }
  const leaf = new ShapeGeometry(mapleLeaf()).rotateX(-Math.PI / 2)
  art.add(ball(.497, .241, .44, 2, 10), fade('#ff921a', '#9e2a18', .24, 0), { at: [3.54, 0, -10.89] })
  for (let i = 0; i < 320; i++) {
    const a = i * 2.4, r = random() * .65, n = i % 7, pile = i < 236
    const at: P3 = pile ? [3.54 + Math.cos(a) * r, .04 + .25 * Math.max(0, 1 - (r / .56) ** 2), -10.89 + Math.sin(a) * r]
      : [4.05 + n * .358 + random() * .27, .19 + n * .16, -10.83 + random() * 2.77]
    art.add(leaf.clone(), ['#ffba16', '#be1620', '#ff6a16'][i % 3], { at, scale: .117, turn: [random() * .31, a, .17] })
  }
  leaf.dispose()
}

function signs(scene: Scene, art: Sculpt) {
  function plaque(x: number, z: number, angle: number, width: number, lines: string[], high: number) {
    const color = '#ecb96e', wood = '#64302a', height = .43 * lines.length
    art.add(box(.114, high - height / 2, .103), wood, { at: [x, high / 2 - height / 4, z], turn: [0, angle, 0] })
    art.add(box(width + .108, height + .109, .14), wood, { at: [x, high, z], turn: [0, angle, 0] })
    art.add(box(width + .22, .092, .32), '#372839', { at: [x, high + height / 2 + .075, z], turn: [0, angle, 0] })
    lines.forEach((text, i) => {
      const face = board(width, .431, lettering(text, { bg: color, fg: '#341b28', font: fonts.brush, weight: 700, size: .78 }), 200)
      face.rotation.y = angle
      face.position.set(x + Math.sin(angle) * .072, high + .215 * (lines.length - 1) - .43 * i, z + Math.cos(angle) * .072)
      scene.add(face)
    })
  }
  plaque(-4.33, -.81, 1.14, 1.41, ['本堂 →', '池 ↗'], 1.53)
  plaque(-4.06, -12.61, 1.66, 1.48, ['樹齢三百年'], .92)
  plaque(-4.08, -17.16, 1.21, 1.66, ['開門 午前九時', '閉門 午後五時'], 1.58)
}

export function createTemple(scene: Scene): Stage {
  const art = new Sculpt(), solids: Solid[] = [[-5, -3.73, 1.6, 10.72], [3.14, 4.3, -11.31, -10.54], [-5, 5, -25, -19.78]]
  afternoon(scene)
  paving(scene, trees)
  grove(scene, art)
  gate(art)
  borders(art, solids)
  gardenSteps(art)
  signs(scene, art)
  pond(scene, art)
  const steam = teahouse(scene, art), wind = drifting(scene)
  const { body } = sceneInk(0)
  body.uniforms.light.value = body.uniforms.light.value.clone().set(.86, .68, .36).normalize()
  body.uniforms.rim.value = new Color('#784535')
  scene.add(new Mesh(art.build()!, body))
  return {
    solids,
    drift(t) { steam(t); wind(t) },
    light({ body }) {
      body.uniforms.flash.value = new Color('#ffab4d')
      body.uniforms.flashAmount.value = .033
      body.uniforms.hairGlow.value.multiply(new Color('#ffe0ad'))
    },
  }
}
