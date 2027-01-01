import { DoubleSide, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, TorusGeometry, type Scene } from 'three'
import { ball, fade, lock, turned, Sculpt } from '@/shared/engine/sculpt'
import { box, rod, sceneInk } from './kit'
import { board, fonts, lettering, painted } from './signs'
import { roof } from './templeGate'

const wood = '#6d3230', black = '#2f2231', red = '#dc1627', half = Math.PI / 2
const kettle = 4.85

function parasol(art: Sculpt, x: number, z: number) {
  const y = 2.67, at: [number, number, number] = [x, y, z]
  art.add(rod(.044, y), black, { at: [x, y / 2, z] })
  art.add(rod(.123, .21), black, { at })
  art.add(turned([[0, .05], [.34, -.017], [1.34, -.304], [1.68, -.438], [1.67, -.473], [1.34, -.33], [.32, -.04], [0, .014]], { segments: 36 }), fade('#ff5a29', red, y, y - .39), { at })
  for (const r of [.42, 1.45, 1.57]) {
    const h = r === .42 ? -.04 : -.3 - (r - 1.34) * .4
    art.add(turned([[r, h + .009], [r + .046, h - .007]], { segments: 36 }), '#ffd484', { at })
  }
  for (let i = 0; i < 36; i++) {
    const a = i * Math.PI / 18, u = Math.cos(a), v = Math.sin(a)
    art.add(lock([[x, y + .04, z], [x + 1.23 * u, y - .27, z + 1.23 * v], [x + 1.69 * u, y - .453, z + 1.69 * v]], [.014, .012], { flat: 1, sides: 4, steps: 4 }), '#9c1224')
    if (!(i % 2)) art.add(lock([[x, y - .81, z], [x + .68 * u, y - .226, z + .68 * v], [x + 1.68 * u, y - .465, z + 1.68 * v]], [.019, .012], { flat: 1, sides: 4, steps: 4 }), '#ffb651')
  }
}

function steam(scene: Scene) {
  const map = painted(1, 1, (p, w) => {
    const r = w / 2, glow = p.createRadialGradient(r, r, 0, r, r, r)
    glow.addColorStop(0, '#fffbe67a'); glow.addColorStop(1, '#ffffff00')
    p.fillStyle = glow; p.fillRect(0, 0, w, w)
  }, 64)
  const mist = new InstancedMesh(new PlaneGeometry(), new MeshBasicMaterial({ map, side: DoubleSide, transparent: true, depthWrite: false }), 10)
  const one = new Object3D()
  function drift(t: number) {
    for (let i = 0; i < mist.count; i++) {
      const k = (t * .46 + i / mist.count) % 1
      one.position.set(-4.11 + Math.sin(i + t) * k * .115, 1.403 + k * .61, kettle + .09 * k * Math.cos(i + t))
      one.rotation.y = i
      one.scale.setScalar(.26 * Math.sin(Math.PI * k))
      one.updateMatrix(); mist.setMatrixAt(i, one.matrix)
    }
    mist.instanceMatrix.needsUpdate = true
  }
  scene.add(mist)
  drift(0)
  return drift
}

export function teahouse(scene: Scene, art: Sculpt) {
  art.add(box(2.64, 2.81, 4.83), wood, { at: [-6.56, 1.39, 6] })
  art.add(box(1.54, .86, 4.8), '#894630', { at: [-4.92, .43, 6] })
  for (let i = 0; i < 28; i++) art.add(box(.068, .81, .114), wood, { at: [-4.14, .41, 3.74 + i * .168] })
  art.add(box(1.45, .102, 5), '#b96038', { at: [-4.76, .872, 6] })
  for (let j = -2; j <= 2; j++) {
    const z = 6 + j * .94
    art.add(box(.095, 1.44, .887), fade('#ffba66', '#fff3ad', 2.15, 1), { at: [-5.23, 1.58, z] })
    for (let k = -1; k <= 1; k++) art.add(box(.047, 1.45, .026), wood, { at: [-5.161, 1.58, z + k * .223] })
    for (let k = 0; k < 5; k++) art.add(box(.053, .027, .89), wood, { at: [-5.163, 1.16 + k * .268, z] })
    art.add(box(.054, .678, .911), '#28554c', { at: [-4.16, 2.23, z] })
    for (const y of [1.95, 2.448]) art.add(box(.061, .021, .908), '#ffdb8e', { at: [-4.16, y, z] })
  }
  const sign = board(.55, .47, lettering('茶', { font: fonts.brush, fg: '#fff2cb', bg: '#28554c', size: .93 }))
  sign.rotation.y = half; sign.position.set(-4.129, 2.205, 5.06)
  scene.add(sign)
  for (const z of [3.61, 8.39]) {
    art.add(box(.17, 2.7, .17), wood, { at: [-4.13, 1.35, z] })
    art.add(turned([[.119, .28], [.185, .181], [.185, -.181], [.119, -.28]], { segments: 14 }), '#ff6a26', { at: [-3.9, 2.09, z] })
    for (let j = -3; j <= 3; j++) art.add(rod(.189, .014, 14), red, { at: [-3.9, 2.09 + j * .056, z] })
    for (const y of [1.81, 2.37]) art.add(rod(.124, .074), black, { at: [-3.9, y, z] })
  }
  art.add(box(3.9, .285, 5.33), wood, { at: [-5.72, 2.62, 6] })
  const awning = new Sculpt()
  roof(awning, 0, 0, 0, 3.11, 2.29, .93)
  scene.add(new Mesh(awning.build()!.rotateY(half).translate(-5.78, 2.89, 6), sceneInk(0).body))
  art.add(box(2.62, .65, 4.89), wood, { at: [-5.78, 2.88, 6] })
  for (const z of [3.62, 4.58, 5.52, 6.48, 7.42, 8.38]) {
    art.add(box(.81, .163, .169), '#9d4a2a', { at: [-3.96, 2.615, z] })
    art.add(box(.047, .114, .118), '#ffd382', { at: [-3.54, 2.615, z] })
  }
  for (const z of [4.07, 6.36, 7.69]) {
    art.add(box(.536, .041, .8), black, { at: [-4.49, .948, z] })
    for (const s of [-1, 1]) {
      art.add(rod(.145, .024, 14), '#f4dfa7', { at: [-4.478, .977, z + .18 * s] })
      if (s > 0) {
        art.add(turned([[.101, .164], [.086, .036], [.061, .008]], { segments: 14 }), '#f7fff2', { at: [-4.478, .99, z + .18] })
        art.add(rod(.094, .013, 14), '#91a834', { at: [-4.478, 1.144, z + .18] })
        art.add(rod(.096, .017, 14), '#438996', { at: [-4.478, 1.09, z + .18] })
      } else for (let i = -1; i <= 1; i++) art.add(ball(.052, .055, .082, 2.4, 10), ['#fdac9d', '#fff0ca', '#aad074'][i + 1], { at: [-4.47 + i * .096, 1.034, z - .18] })
    }
  }
  art.add(rod(.291, .269, 18), '#b74e30', { at: [-4.46, 1.058, kettle] })
  art.add(rod(.257, .049, 16), '#ff8e13', { at: [-4.46, 1.197, kettle] })
  art.add(turned([[0, .33], [.135, .271], [.22, .195], [.22, .086], [.16, 0]], { segments: 20 }), black, { at: [-4.46, 1.202, kettle] })
  art.add(new TorusGeometry(.201, .022, 6, 18, Math.PI), black, { at: [-4.46, 1.423, kettle], turn: [0, half, 0] })
  art.add(rod(.131, .036), '#6b4642', { at: [-4.46, 1.49, kettle] })
  art.add(lock([[-4.33, 1.28, kettle], [-4.2, 1.32, kettle], [-4.11, 1.427, kettle]], [.086, .054, .05], { flat: 1 }), black)
  parasol(art, -5.12, 9.9)
  for (const z of [9.68, 2.66]) {
    art.add(box(.71, .136, 1.97), wood, { at: [-4.11, .377, z] })
    art.add(box(.743, .084, 2.02), red, { at: [-4.11, .474, z] })
    for (const s of [-1, 1]) {
      art.add(box(.56, .384, .14), wood, { at: [-4.12, .187, z + s * .79] })
      art.add(box(.754, .23, .04), red, { at: [-4.11, .401, z + s * 1.004] })
    }
  }
  return steam(scene)
}
