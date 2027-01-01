import { AdditiveBlending, BackSide, Color, DoubleSide, Fog, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, Shape, ShapeGeometry, SphereGeometry, type Scene } from 'three'
import { cloud, scatter } from '@/shared/engine/scenery'
import { fade, Sculpt } from '@/shared/engine/sculpt'
import { painted } from './signs'

const autumn = ['#c32c27', '#f34819', '#ff9820', '#ffca35', '#a5212d', '#e95813']
const lobes = [[0, 1], [.15, .35], [.61, .72], [.46, .18], [.94, .24], [.51, -.12], [.67, -.33], [.09, -.19], [.025, -.71]]
const outline = [...lobes, ...lobes.slice().reverse().map(([x, y]) => [-x, y])]

export function mapleLeaf() {
  const shape = new Shape().moveTo(0, 1)
  for (const [x, y] of outline) shape.lineTo(x, y)
  return shape.closePath()
}

export function printLeaf(p: CanvasRenderingContext2D, x: number, y: number, r: number, angle: number, dye: string) {
  p.save(); p.translate(x, y); p.rotate(angle); p.scale(r, r)
  p.fillStyle = dye
  p.beginPath()
  for (const [u, v] of outline) p.lineTo(u, v)
  p.fill(); p.restore()
}

export function afternoon(scene: Scene) {
  scene.background = new Color('#ffdf94')
  scene.fog = new Fog('#ffe1a5', 13, 66)
  const sky = new Sculpt(), hills = new Sculpt(), random = scatter(315)
  sky.add(new SphereGeometry(122, 40, 40), fade('#5cbbd5', '#fff0ae', 56, 3))
  scene.add(new Mesh(sky.build()!, new MeshBasicMaterial({ vertexColors: true, fog: false, side: BackSide })))
  for (let i = 0; i < 10; i++) {
    const a = i * .63
    cloud(hills, [81 * Math.sin(a), 22 + random() * 12, 81 * Math.cos(a)], 5 + random() * 6)
  }
  for (let j = 0; j < 3; j++) {
    const ridge = new PlaneGeometry(1, 1, 320), p = ridge.attributes.position, r = 76 - 14 * j
    for (let i = 0; i < p.count; i++) {
      const a = -(i % 321) * Math.PI / 160
      const h = 17 - 4 * j + 4 * Math.cos(7 * a + j) + Math.sin(21 * a) + random() * 1.4
      p.setXYZ(i, r * Math.sin(a), i <= 320 ? h : -4, r * Math.cos(a))
    }
    hills.add(ridge, fade(['#a599ae', '#ba7472', '#d65533'][j], '#ffe3ac', 18 - j * 4, -2))
  }
  scene.add(new Mesh(hills.build()!, new MeshBasicMaterial({ vertexColors: true, fog: false })))
  const map = painted(1, 1, (p, w, h) => {
    const glow = p.createLinearGradient(0, 0, w, 0)
    for (const [t, a] of [[0, 0], [.23, .41], [.31, .2], [.42, .94], [.58, 1], [.69, .23], [.78, .5], [1, 0]])
      glow.addColorStop(t, `rgba(255, 210, 117, ${a})`)
    p.fillStyle = glow; p.fillRect(0, 0, w, h)
    const falloff = p.createLinearGradient(0, 0, 0, h)
    falloff.addColorStop(0, '#fff0'); falloff.addColorStop(.31, '#fff'); falloff.addColorStop(1, '#fff0')
    p.globalCompositeOperation = 'destination-in'; p.fillStyle = falloff; p.fillRect(0, 0, w, h)
  }, 128)
  const sheet = new PlaneGeometry(2.42, 6.4), points = sheet.attributes.position
  for (let i = 0; i < points.count; i++) points.setX(i, points.getX(i) + points.getY(i) * 1.12)
  const rays = new InstancedMesh(sheet, new MeshBasicMaterial({ map, transparent: true, opacity: .116, side: DoubleSide, blending: AdditiveBlending, depthWrite: false }), 6)
  const ray = new Object3D()
  for (let i = 0; i < rays.count; i++) {
    ray.rotation.y = -.37
    ray.position.set(i % 2 ? 1.7 : -.8, 3.2, 10 - i * 6.4)
    ray.updateMatrix(); rays.setMatrixAt(i, ray.matrix)
  }
  scene.add(rays)
}

export function paving(scene: Scene, trees: number[][]) {
  const map = painted(12, 42, (p, w, h) => {
    p.scale(w / 12, h / 42); p.translate(6, 21)
    const random = scatter(765)
    const rect = (x: number, z: number, dx: number, dz: number, ink: string) => {
      p.fillStyle = ink; p.fillRect(x, z, dx, dz)
    }
    rect(-6, -21, 12, 42, '#c09353')
    rect(-3.57, -21, 7.14, 42, '#8c7064')
    for (let z = -21; z < 21; z += .75) {
      for (let x = -3.31; x < 3.3;) {
        const len = Math.min(3.31 - x, x > 1.48 ? 2 : .84 + random() * .68)
        p.fillStyle = ['#e8c59a', '#f7d8a8', '#ffdfad', '#ead1ae', '#f7cf99'][Math.floor(random() * 5)]
        p.beginPath(); p.roundRect(x, z, len - .015, .735, .025 + random() * .056); p.fill()
        rect(x + .054, z + .009, len - .113, .024, '#fff6ca9e')
        rect(x + .06, z + .702, len - .12, .033, '#82545635')
        x += len
      }
      for (const s of [-1, 1]) rect(s * 3.44 - .11, z, .22, .73, '#dcaf84')
    }
    for (let i = 0; i < 29000; i++) rect(random() * 10 - 5, random() * 42 - 21, random() * .047, .023, i % 3 ? '#68424a1c' : '#fff9de61')
    for (let i = 0; i < 5400; i++) {
      const x = (i % 2 ? -1 : 1) * (4.33 - random() ** 3 * (1.57 + .7 * Math.sin(i)))
      const z = random() * 42 - 21
      printLeaf(p, x, z, .048 + random() * .074, i, autumn[i % 6])
    }
    for (let i = 0; i < 520; i++) {
      const z = random() * 42 - 21, x = (random() * 2 - 1) * 3.25
      printLeaf(p, x, z, .045 + random() * .062, i, autumn[i % 6])
    }
    const litter = scatter(187)
    for (const [x, z] of trees) {
      const r = Math.abs(x) > 6 ? 2.21 : 1.29
      const shade = p.createRadialGradient(x, z, 0, x, z, r)
      shade.addColorStop(0, '#26182de6'); shade.addColorStop(1, '#37173100')
      p.fillStyle = shade; p.fillRect(x - r, z - r, 2 * r, 2 * r)
      for (let i = 0; i < 165; i++) {
        const d = r * Math.sqrt(litter())
        printLeaf(p, x + d * Math.cos(i), z + d * Math.sin(i), .052 + litter() * .074, i, autumn[i % 6])
      }
    }
    // Branch shadows and broken sunlight fall diagonally across the path.
    for (const z of [-19, -14, -7, -2, 5, 11, 16, 21]) {
      p.save(); p.translate(4.55, z); p.rotate(.38)
      p.fillStyle = '#42294e49'; p.beginPath()
      p.moveTo(0, -.29); p.lineTo(-3, -.18); p.lineTo(-6, -.84); p.lineTo(-3, -.02)
      p.lineTo(-7, 1.6); p.lineTo(-3, .13); p.lineTo(0, .32)
      for (let i = 0; i < 410; i++) {
        const x = -random() * 10, y = .68 * Math.sin(x * 2 + z) + (random() - .5) * (random() * 4 + .7)
        p.moveTo(x, y); p.ellipse(x, y, .06 + random() ** 2 * .42, .06 + random() * .25, i, 0, 7)
      }
      p.fill(); p.restore()
    }
    for (const s of [-1, 1]) {
      const shade = p.createLinearGradient(s * 4.25, 0, s * 2, 0)
      shade.addColorStop(0, '#371e40a6'); shade.addColorStop(1, '#35184600')
      p.fillStyle = shade; p.fillRect(s > 0 ? 2 : -6, -21, 4, 42)
    }
    for (const z of [-18.5, -12, -7.3, .6, 3.1, 10.6]) {
      for (const s of [-1, 1]) {
        const x = s * 3.9, shadow = p.createRadialGradient(x, z, .23, x, z, .95)
        shadow.addColorStop(0, '#28193188'); shadow.addColorStop(1, '#37173100')
        p.fillStyle = shadow; p.fillRect(x - 1, z - 1, 2, 2)
      }
    }
  }, 96)
  scene.add(new Mesh(new PlaneGeometry(12, 42).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map })))
}

export function drifting(scene: Scene) {
  const random = scatter(158)
  const leaves = new InstancedMesh(new ShapeGeometry(mapleLeaf()), new MeshBasicMaterial({ side: DoubleSide }), 145)
  const seeds = Array.from({ length: leaves.count }, (_, i) => {
    leaves.setColorAt(i, new Color(autumn[i % 6]))
    return [random() * 9 - 4.5, random() * 38 - 21, random() * 6, .27 + random() * .27, .049 + random() * .048]
  })
  const one = new Object3D()
  function drift(t: number) {
    seeds.forEach(([x, z, phase, speed, r], i) => {
      const a = t * speed, h = 6 - (phase + a) % 6
      one.position.set(x + .64 * Math.sin(i + a * 2), h, z + .48 * Math.sin(i + a))
      one.rotation.set(i + .94 * Math.sin(4 * a), i + 2 * a, 3 * a + i)
      one.scale.setScalar(r * Math.min(1, h * 6, 6 - h))
      one.updateMatrix(); leaves.setMatrixAt(i, one.matrix)
    })
    leaves.instanceMatrix.needsUpdate = true
  }
  drift(0)
  scene.add(leaves)
  return drift
}
