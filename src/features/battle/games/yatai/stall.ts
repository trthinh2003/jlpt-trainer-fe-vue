import { AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Points, PointsMaterial, Sprite, SpriteMaterial, SRGBColorSpace, Vector3, type Scene } from 'three'
import { gradient, ridge, scatter } from '@/shared/engine/scenery'
import { ball, fade, lock, releaseTree, Sculpt, surface, turned, type P3 } from '@/shared/engine/sculpt'
import { createInk, inked } from '@/shared/engine/toon'

/** Height of the counter where the dishes stand. */
export const counterTop = .84

function paint(width: number, height: number, draw: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

const glowMap = () => paint(128, 128, pen => {
  const light = pen.createRadialGradient(64, 64, 2, 64, 64, 64)
  light.addColorStop(0, 'rgb(255 255 255 / .9)')
  light.addColorStop(.3, 'rgb(255 255 255 / .34)')
  light.addColorStop(1, 'rgb(255 255 255 / 0)')
  pen.fillStyle = light
  pen.fillRect(0, 0, 128, 128)
})

/** The full moon with the rabbit that pounds rice cakes on it. */
const moonMap = () => paint(256, 256, pen => {
  const light = pen.createRadialGradient(112, 104, 20, 128, 128, 124)
  light.addColorStop(0, '#fffdf0')
  light.addColorStop(1, '#ffe3a3')
  pen.fillStyle = light
  pen.beginPath()
  pen.arc(128, 128, 122, 0, Math.PI * 2)
  pen.fill()
  pen.fillStyle = '#eec98199'
  const blobs: [number, number, number, number, number][] = [
    [112, 150, 34, 42, .2], [138, 104, 24, 21, 0], [130, 66, 8, 28, -.22], [152, 68, 8, 28, .3], [146, 142, 24, 9, .5], [186, 168, 22, 15, 0], [186, 182, 15, 22, 0],
  ]
  pen.beginPath()
  for (const [x, y, rx, ry, turn] of blobs) {
    pen.moveTo(x + rx * Math.cos(turn), y + rx * Math.sin(turn))
    pen.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2)
  }
  pen.fill()
})

/** One panel of the split curtain, with a single character on it. */
const curtainMap = (letter: string) => paint(256, 288, pen => {
  const cloth = pen.createLinearGradient(0, 0, 0, 288)
  cloth.addColorStop(0, '#3f2f86')
  cloth.addColorStop(1, '#5b45b0')
  pen.fillStyle = cloth
  pen.fillRect(0, 0, 256, 288)
  pen.fillStyle = '#ffffff14'
  for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) {
    pen.beginPath()
    pen.arc(x * 64 + (y % 2) * 32, y * 58, 26, 0, Math.PI * 2)
    pen.fill()
  }
  pen.fillStyle = '#fff3d6'
  pen.font = '900 170px "Hiragino Maru Gothic ProN","Yu Gothic UI","Noto Sans JP",sans-serif'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.fillText(letter, 128, 158)
})

function lantern(size: number, color: string, deep: string) {
  const art = new Sculpt()
  art.add(turned([[.42, .92], [.74, .74], [.95, .34], [1, 0], [.95, -.34], [.74, -.74], [.42, -.92]].map(([r, y]): [number, number] => [r * size, y * size]), { segments: 28, smooth: 40, pleats: 0 }), fade(color, deep, size * .8, -size), {}, surface.cloth)
  for (let i = -3; i <= 3; i++) {
    const y = i * .24
    const r = Math.sqrt(1 - (y * .78) ** 2) * size * 1.012
    art.add(turned([[r, y * size + .012 * size], [r + .018 * size, y * size], [r, y * size - .012 * size]], { segments: 28 }), deep)
  }
  for (const y of [.96, -.96]) art.add(turned([[0, .07 * size], [.44 * size, .06 * size], [.44 * size, -.06 * size], [0, -.07 * size]], { segments: 22 }), '#3b2444', { at: [0, y * size, 0] })
  art.add(lock([[0, -1.02 * size, 0], [0, -1.3 * size, 0], [0, -1.62 * size, 0]], [.03 * size, .07 * size, .1 * size], { flat: 1 }), '#ffd36b')
  return art
}

function booth() {
  const art = new Sculpt()
  const wood = fade('#e39a5f', '#a45c3a', .8, 0)
  // The counter, planks in front and a thick top.
  for (let i = 0; i < 9; i++) art.add(ball(.182, .4, .06, 7, 14), i % 2 ? wood : fade('#d98d54', '#965334', .8, 0), { at: [-2.86 + i * .365, .39, .93] })
  art.add(ball(1.78, .055, .43, 9, 30), fade('#ffc88c', '#e39f63', counterTop, counterTop - .1), { at: [-1.4, counterTop - .055, .62] })
  art.add(ball(1.7, .03, .03, 7, 20), '#7a3f2d', { at: [-1.4, .12, 1] })
  // Posts and the awning.
  for (const x of [-3.02, .24]) art.add(new BoxGeometry(.13, 3.1, .13), fade('#b86c45', '#7a4030', 3, 0), { at: [x, 1.55, .1] })
  for (let i = 0; i < 12; i++) {
    const x = -3.18 + i * .325
    art.add(ball(.166, .05, .62, 7, 14), i % 2 ? '#fff4e2' : '#e2503f', { at: [x, 3.06, .42], turn: [.42, 0, 0] })
    art.add(ball(.164, .13, .03, 3, 14), i % 2 ? '#fff4e2' : '#e2503f', { at: [x, 2.77, .98] })
  }
  art.add(new BoxGeometry(3.7, .12, .12), '#8f4f38', { at: [-1.4, 3.24, -.12] })
  // Shelf with jars at the back.
  art.add(new BoxGeometry(3.1, .07, .34), '#9a5a40', { at: [-1.4, 1.72, -1.02] })
  art.add(new BoxGeometry(3.3, 3, .08), fade('#6a3f58', '#4b2c4c', 2.9, .3), { at: [-1.4, 1.5, -1.24] })
  const jars: [number, string, string][] = [[-2.72, '#8fd4c4', '#4d9c97'], [-2.36, '#ffcf83', '#d58a4a'], [-.5, '#f3a3a8', '#c65f72'], [-.12, '#b7b0f0', '#7a6cc8']]
  for (const [x, light, deep] of jars) {
    art.add(turned([[0, .36], [.07, .36], [.08, .3], [.15, .2], [.16, .02], [.12, 0], [0, 0]], { segments: 20, smooth: 20 }), fade(light, deep, 2.1, 1.75), { at: [x, 1.755, -1] }, surface.gem)
    art.add(ball(.075, .04, .075, 3, 14), '#7a4030', { at: [x, 2.13, -1] })
  }
  // A pot that keeps steaming.
  art.add(turned([[.2, .2], [.23, .19], [.24, .02], [.17, -.02], [0, -.02]], { segments: 26, smooth: 16 }), fade('#5b5a78', '#34324e', 1.05, .84), { at: [-2.72, counterTop + .02, .42] }, surface.gem)
  art.add(ball(.185, .02, .185, 2, 20), '#ffdf9c', { at: [-2.72, counterTop + .19, .42] })
  return art
}

function street(random: () => number) {
  const art = new Sculpt()
  art.add(turned([[0, 0], [11, 0], [11, -.4], [0, -.4]], { segments: 48 }), fade('#6b5794', '#43366f', 0, -.3))
  for (let row = 0; row < 7; row++) for (let i = 0; i < 9; i++) {
    const x = (i - 4) * .92 + (row % 2) * .46 + (random() - .5) * .12
    art.add(ball(.4 - random() * .05, .03, .19, 4, 14), ['#8470ad', '#7a66a4', '#8f7cb6'][Math.floor(random() * 3)], { at: [x, .005, 2.1 - row * .5] })
  }
  // A torii and stone lamps lead up the hill.
  for (const x of [1.35, 3.25]) art.add(turned([[.1, 2.35], [.12, 0]], { segments: 16 }), fade('#ff7a5a', '#c23c48', 2.3, 0), { at: [x, 0, -3.6] })
  art.add(ball(1.42, .1, .13, 7, 18), '#d9454b', { at: [2.3, 2.02, -3.6] }).add(ball(1.72, .13, .17, 6, 18), '#3a2a52', { at: [2.3, 2.5, -3.6] })
  for (const [x, z] of [[1.0, -2.3], [3.7, -2.3]]) {
    const at = (y: number): P3 => [x, y, z]
    art.add(turned([[.1, .62], [.13, 0], [.2, -.02]], { segments: 14 }), '#8d86b0', { at: at(.02) })
    art.add(ball(.17, .14, .17, 5, 14), '#ffe2a0', { at: at(.78) }).add(turned([[0, .26], [.08, .2], [.3, .02], [.28, -.03], [0, -.03]], { segments: 18, smooth: 14 }), '#7a739f', { at: at(.94) })
  }
  for (const [x, z, size] of [[4.7, -2.7, 1.1], [-4.5, -2.4, 1.2], [5.9, -3.9, 1.5]]) for (let i = 0; i < 3; i++)
    art.add(turned([[0, .95], [.18, .55], [.5, .06], [.42, -.02], [0, .02]].map(([r, y]): [number, number] => [r * size, y * size]), { segments: 16, smooth: 12, pleats: 7, pleat: .06 }), fade('#5b8f8a', '#2f4f6b', (1.7 + i * .5) * size, .4), { at: [x, (.35 + i * .52) * size, z], scale: 1 - i * .16 })
  return art
}

/** The night around the stall: sky, street, booth, curtain and lights. */
export function createStall(scene: Scene) {
  const random = scatter(9157)
  const group = new Group()
  scene.background = gradient([[0, '#17133f'], [.34, '#33276d'], [.6, '#7a4a8c'], [.78, '#e08a86'], [1, '#ffbf8f']])
  const far = createInk(0)
  const ink = createInk(.009, '#8f74c0')
  const glows = glowMap()
  const flat: MeshBasicMaterial[] = []
  const lights: SpriteMaterial[] = []

  const moonlight = new MeshBasicMaterial({ map: moonMap(), transparent: true, depthWrite: false })
  const moon = new Mesh(new PlaneGeometry(1.9, 1.9), moonlight)
  moon.position.set(3.5, 3.95, -11)
  moon.renderOrder = -1
  flat.push(moonlight)
  group.add(moon)
  const sky = new BufferGeometry().setFromPoints(Array.from({ length: 170 }, () => new Vector3(random() * 26 - 13, 1.8 + random() * 9, -12)))
  const twinkle = [.13, .22].map((size, i) => {
    const material = new PointsMaterial({ map: glows, color: '#fff3d0', size, transparent: true, depthWrite: false, blending: AdditiveBlending })
    const part = sky.clone()
    part.setDrawRange(i * 110, i ? 60 : 110)
    group.add(new Points(part, material))
    return material
  })
  sky.dispose()
  group.add(inked(new Sculpt()
    .add(ridge([[-16, 1.2], [-11, 2.4], [-7, 1.4], [-3, 2.6], [1, 1.5], [5, 2.7], [10, 1.6], [16, 2.3]]), fade('#54408c', '#a5638f', 2.6, .2), { at: [0, -.5, -10] })
    .add(ridge([[-16, .9], [-9, 1.5], [-5, .8], [0, 1.5], [4, .9], [8, 1.6], [16, 1]]), fade('#3b2d6d', '#6b4683', 1.5, 0), { at: [0, -.5, -7] })
    .build()!, far))
  group.add(inked(street(random).build()!, ink), inked(booth().build()!, ink))

  function shine(at: P3, size: number, color: string, opacity: number) {
    const material = new SpriteMaterial({ map: glows, color, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity })
    const sprite = new Sprite(material)
    sprite.position.set(...at)
    sprite.scale.setScalar(size)
    lights.push(material)
    group.add(sprite)
    return sprite
  }
  shine([3.5, 3.95, -11.2], 5.4, '#ffe9b8', .5)
  for (const x of [1.0, 3.7]) shine([x, .8, -2.1], 1.5, '#ffb45c', .6)

  const lamps = ([[-2.62, 2.35, 1.12, .25, 1], [.02, 2.35, 1.12, .25, 1], [.95, 2.95, -1.5, .2, 0], [1.75, 2.72, -1.5, .2, 1], [2.6, 2.68, -1.5, .2, 0], [3.45, 2.86, -1.5, .2, 1]] as const).map(([x, y, z, size, red]) => {
    const swing = new Group()
    swing.position.set(x, y + size * 1.25, z)
    const body = inked(lantern(size, red ? '#ff9a6b' : '#fff0c0', red ? '#dc3f43' : '#ffb65e').build()!, ink)
    body.position.y = -size * 1.25
    swing.add(body)
    group.add(swing)
    return { swing, glow: shine([x, y, z + .3], size * 5.4, red ? '#ff7a4a' : '#ffc470', .5) }
  })
  const rope = new Sculpt().add(lock([[.3, 3.32, -1.5], [1.35, 3.06, -1.5], [2.2, 2.96, -1.5], [3.1, 3.02, -1.5], [4.6, 3.5, -1.5]], [.012, .012, .012], { flat: 1, steps: 30 }), '#2a1d42')
  group.add(inked(rope.build()!, far))

  const curtain = [...'あやかし'].map((letter, i) => {
    const map = curtainMap(letter)
    const material = new MeshBasicMaterial({ map, side: DoubleSide })
    flat.push(material)
    const cloth = new Mesh(new PlaneGeometry(.62, .7).translate(0, -.35, 0), material)
    cloth.position.set(-2.38 + i * .655, 2.92, -.1)
    group.add(cloth)
    return cloth
  })

  const mist = Array.from({ length: 5 }, () => shine([-2.72, 1.2, .5], .4, '#ffffff', 0))
  const wisps = Array.from({ length: 3 }, (_, i) => shine([1 + i, 2, -2.6], .8, i % 2 ? '#8fd0ff' : '#9dffe0', .7))

  scene.add(group)
  return {
    update(time: number) {
      lamps.forEach(({ swing, glow }, i) => {
        swing.rotation.z = .05 * Math.sin(time * 1.1 + i * 1.7)
        glow.material.opacity = .46 + .06 * Math.sin(time * 2.7 + i * 2.1)
      })
      twinkle.forEach((material, i) => { material.opacity = .8 + .2 * Math.sin(time * (1.3 + i) + i * 2) })
      curtain.forEach((cloth, i) => { cloth.rotation.x = .07 * Math.sin(time * 1.3 + i * .7) })
      mist.forEach((puff, i) => {
        const p = (time * .28 + i / mist.length) % 1
        puff.position.set(-2.72 + .1 * Math.sin(p * 7 + i), 1.08 + p * .95, .5)
        puff.scale.setScalar(.22 + p * .5)
        puff.material.opacity = .34 * Math.sin(Math.PI * p)
      })
      wisps.forEach((wisp, i) => {
        wisp.position.set(1.1 + i * 1.35 + .5 * Math.sin(time * .5 + i * 2), 1.5 + i % 2 * .6 + .22 * Math.sin(time * .9 + i), -2.7)
        wisp.scale.setScalar(.62 + .1 * Math.sin(time * 4 + i))
      })
    },
    dispose() {
      releaseTree(group)
      group.traverse(node => { if (node instanceof Points) node.geometry.dispose() })
      for (const material of [far.body, ink.body, ink.outline, ...lights, ...twinkle]) material?.dispose()
      for (const material of flat) {
        material.map?.dispose()
        material.dispose()
      }
      glows.dispose()
      if (scene.background instanceof CanvasTexture) scene.background.dispose()
    },
  }
}
