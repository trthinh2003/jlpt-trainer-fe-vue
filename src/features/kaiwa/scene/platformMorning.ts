import { BackSide, Color, Fog, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, type Scene } from 'three'
import { foliage, leaflets } from '@/shared/engine/plants'
import { cloud, scatter } from '@/shared/engine/scenery'
import { fade, lock, Sculpt, type P3 } from '@/shared/engine/sculpt'
import { box, rod, sceneInk, stand } from './kit'
import { edge, posts } from './platformPlan'
import { wire } from './props'
import { fonts, painted } from './signs'

export function morning(scene: Scene) {
  scene.background = new Color('#bfefff')
  scene.fog = new Fog('#d4efff', 28, 105)
  const sky = new Sculpt(), town = new Sculpt(), random = scatter(326)
  sky.add(new SphereGeometry(124, 48, 48), fade('#3996e9', '#fffedd', 51, -5))
  scene.add(new Mesh(sky.build()!, new MeshBasicMaterial({ side: BackSide, vertexColors: true, fog: false })))
  const hills = new Sculpt()
  for (let i = 0; i < 14; i++) {
    const a = i * .45
    cloud(hills, [Math.sin(a) * 83, 17 + random() * 16, Math.cos(a) * 83], 4 + random() * 4)
  }
  for (let layer = 0; layer < 2; layer++) {
    const ridge = new PlaneGeometry(1, 1, 320)
    const p = ridge.attributes.position, distance = 81 - layer * 21
    for (let i = 0; i < p.count; i++) {
      const a = -(i % 321) * Math.PI / 160
      const h = 19 + 6 * Math.cos(8 * a + layer) + 2 * Math.sin(a * 21) + random() * 1.4 - layer * 7
      p.setXYZ(i, distance * Math.sin(a), i <= 320 ? h : -6, distance * Math.cos(a))
    }
    hills.add(ridge, fade(layer ? '#68aeb7' : '#86bbdc', '#e3f5ee', 23 - layer * 7, 0))
  }
  scene.add(new Mesh(hills.build()!, new MeshBasicMaterial({ vertexColors: true, fog: false })))
  for (let i = -10; i <= 10; i++) {
    const z = i * 4.8, x = 23 + random() * 8, h = 3.7 + random() * 6
    town.add(box(5, h + 1, 4.5), fade(i % 2 ? '#fff2d7' : '#dae6fc', '#9fb6ce', h, 1), { at: [x, h / 2 - .5, z] })
    town.add(box(5.3, .24, 4.8), i % 3 ? '#7790ad' : '#cc836b', { at: [x, h, z] })
    town.add(box(1.5, .78, 2), '#d3dfea', { at: [x, h + .39, z - .7] })
    for (let y = h - 1; y > 1; y -= 1.55) {
      for (const dz of [-1.45, 0, 1.45]) town.add(box(.09, .9, 1.04), '#88abc3', { at: [x - 2.5, y, z + dz] })
      town.add(box(.57, .17, 4.23), '#f5e6d6', { at: [x - 2.72, y - .52, z] })
    }
  }
  for (const z of [-35, -27, -19, -12, -3, 5, 12, 21, 30, 39]) {
    const x = 17.8 + random(), h = 3.8 + random() * 1.8
    town.add(rod(.22, h), '#765561', { at: [x, h / 2, z] })
    for (let j = 0; j < 6; j++) {
      const a = j * 2.51, y = h + j * .29, r = 1.35 + random() * .5
      const at: P3 = [x + 1.29 * Math.cos(a), y, z + 1.58 * Math.sin(a)]
      town.add(lock([[x, 1.6, z], [x, 2.4, z + .36 * Math.sin(a)], at], [.115, .08, .035], { steps: 6, sides: 6 }), '#755461')
      const paint = fade(j % 2 ? '#d8ed75' : '#a3e473', '#287365', y + 1.12, y - 1.28)
      town.add(foliage(r, random, .83, 23, 14), paint, { at })
      town.add(leaflets(r, 55, .21, random, .83), paint, { at })
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const x = i % 2 ? -.42 : 16, z = s * (33 + i * 2.8), r = 2.47 + random()
      const paint = fade('#b7db6b', '#396c64', 4, -.52), at: P3 = [x, 1.3, z]
      town.add(foliage(r, random, 1.26, 22, 15), paint, { at })
      town.add(leaflets(r, 110, .38, random, 1.26), paint, { at })
    }
    for (const x of [3.06, 12.72]) {
      town.add(box(.45, 1.66, 47), '#97a3ac', { at: [x, -.5, s * 57.5] })
      town.add(box(.11, .11, 47), '#446979', { at: [x, 1.25, s * 57.5] })
      for (let i = 0; i < 23; i++) town.add(rod(.039, 1), '#446979', { at: [x, .79, s * (34 + i * 2)] })
    }
    const z = s * 29
    town.add(rod(.077, 3.63), '#526975', { at: [3.87, .54, z] })
    town.add(box(.58, 1.29, .32), '#21344a', { at: [3.87, 2.36, z] })
    for (let k = -1; k <= 1; k++) {
      town.add(rod(.18, .19, 14), '#172037', { at: [3.87, 2.37 + .394 * k, z - s * .22], turn: [Math.PI / 2, 0, 0] })
      town.add(rod(.135, .055, 14), k === 1 ? '#42ffb4' : '#344153', { at: [3.87, 2.37 + .394 * k, z - s * .31], turn: [Math.PI / 2, 0, 0] })
    }
  }
  scene.add(stand(town, 0))
}

export function railway(art: Sculpt) {
  const iron = '#575568'
  art.add(box(90, .23, 240), '#847e84', { at: [0, -1.4, 0] })
  for (const x of [6.13, 9.78]) {
    for (let i = -64; i <= 64; i++) art.add(box(2.59, .16, .29), '#5c4b52', { at: [x, -1.22, i * .73] })
    for (const s of [-1, 1]) {
      art.add(box(.115, .14, 216), iron, { at: [x + s * .71, -1.08, 0] })
      art.add(box(.14, .042, 216), '#d4dcde', { at: [x + s * .71, -.995, 0] })
    }
    art.add(box(.024, .023, 191), iron, { at: [x, 4.47, 0] })
    for (let i = -4; i <= 3; i++) {
      const z = i * 14
      wire(art, [x, 5.69, z], [x, 5.69, z + 14], .83)
      for (const k of [.25, .5, .75]) {
        const h = 1.22 - .83 * 4 * k * (1 - k)
        art.add(box(.017, h, .017), iron, { at: [x, 4.47 + h * .5, z + k * 14] })
      }
    }
  }
  for (let z = -56; z <= 56; z += 14) {
    art.add(rod(.117, 6.9), '#727985', { at: [12.48, 2.47, z] })
    art.add(box(8.1, .14, .15), iron, { at: [8.82, 5.82, z] })
    art.add(box(2.6, .097, .12), iron, { at: [11.36, 5.18, z], turn: [0, 0, -.51] })
    for (const x of [6.13, 9.78]) art.add(rod(.055, 1.27), iron, { at: [x, 5.1, z] })
  }
  art.add(box(4.8, 1.3, 68), '#93909b', { at: [13.98, -.66, 0] })
  art.add(box(4.9, .19, 68), '#f2ecdc', { at: [13.98, -.09, 0] })
  art.add(box(.28, .03, 68), '#ffbd29', { at: [12.08, .017, 0] })
  for (let z = -34; z <= 34; z += .27) art.add(box(.042, 1.33, .039), '#7a8f96', { at: [16.2, .65, z] })
  for (const y of [.19, 1.32]) art.add(box(.09, .09, 68), '#538d90', { at: [16.2, y, 0] })
  for (let z = -24; z <= 24; z += 8) {
    art.add(box(.23, 3.42, .21), '#328287', { at: [14.86, 1.7, z] })
    art.add(box(4.7, .18, .16), '#507387', { at: [14.02, 3.36, z] })
    art.add(box(4.82, .16, 6.83), '#e1ece7', { at: [14.02, 3.52, z] })
    art.add(box(4.87, .14, 6.84), '#27828a', { at: [14.02, 3.66, z] })
    for (const dz of [-2, 2]) {
      art.add(box(.088, .55, 1.87), '#ee8a43', { at: [15.24, .83, z + dz], turn: [0, 0, -.16] })
      art.add(box(.52, .14, 1.87), '#ff9554', { at: [15, .55, z + dz] })
      art.add(box(.21, .53, 1.46), iron, { at: [15, .26, z + dz] })
    }
  }
}

export function paving(scene: Scene) {
  const stamp = new Sculpt().add(new SphereGeometry(.035, 7, 2, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .39, 1), '#ffdc47')
  const bumps = new InstancedMesh(stamp.build()!, sceneInk(0).body, 105 * 16)
  const at = new Matrix4()
  let count = 0
  const map = painted(9, 50, (p, w, h) => {
    const random = scatter(314)
    p.scale(w / 9, h / 50); p.translate(4.5, 27)
    const rect = (x: number, z: number, dx: number, dz: number, color: string) => {
      p.fillStyle = color; p.fillRect(x, z, dx, dz)
    }
    rect(-4.5, -27, 9, 50, '#aea69e')
    for (let z = -27; z < 23; z += .6) for (let x = -4.5; x < 4.5; x += .9) {
      rect(x, z, .888, .589, ['#eee2d0', '#e4dbcf', '#f3e7d6', '#e8dfd4'][Math.floor(random() * 4)])
    }
    for (let i = 0; i < 32000; i++) rect(random() * 9 - 4.5, random() * 50 - 27, .023, .018, '#51516a15')
    rect(4.05, -27, .45, 50, '#858998')
    rect(4.12, -27, .24, 50, '#fffcf4')
    rect(edge - .06, -27, .53, 50, '#c38824')
    for (let z = -27; z < 23; z += .48) {
      rect(edge - .048, z, .504, .467, '#ffca27')
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const x = edge + .026 + i * .119, y = z + .058 + j * .117
        if (y < 23) bumps.setMatrixAt(count++, at.makeTranslation(x, 0, y))
        for (const k of [0, 1]) {
          p.fillStyle = k ? '#ffe166' : '#cb8321'
          p.beginPath(); p.arc(x + k * .009, y - k * .014, .036, 0, 7); p.fill()
        }
      }
    }
    for (let i = -5; i <= 4; i++) {
      const z = 1.2 + i * 4.9
      rect(2.99, z - .86, .09, 1.72, '#ffffff')
      for (const s of [-1, 1]) {
        rect(1.67, z + s * .87, 1.42, .056, '#ffffff')
        rect(1.67, z + s * .36, 1.42, .046, '#ffffff')
      }
      p.save(); p.translate(2.6, z); p.rotate(Math.PI / 2)
      rect(-.67, -.29, 1.34, .57, '#007581')
      p.fillStyle = '#ffffff'; p.font = `bold .29px ${fonts.gothic}`; p.textAlign = 'center'
      p.fillText(`${3 - Math.floor(i / 3)}号車`, 0, .1)
      p.restore()
    }
    p.save()
    p.fillStyle = '#283d7850'
    p.beginPath()
    for (const z of posts) {
      p.moveTo(-5, z - 11.4); p.lineTo(-.96, z - 11.4); p.lineTo(-.96, z); p.lineTo(-5, z)
      p.moveTo(-1, z - 11.4); p.lineTo(1.23, z - 11.4); p.lineTo(1.23, z - .98); p.lineTo(-1, z - 1.65)
      p.moveTo(4.32, z - .12); p.lineTo(4.23, z + .16); p.lineTo(-1, z - 1.32); p.lineTo(-1, z - 1.68)
    }
    p.fill()
    p.restore()
    const shade = p.createLinearGradient(-4.5, 0, -2.9, 0)
    shade.addColorStop(0, '#1f294b99'); shade.addColorStop(1, '#29386700')
    p.fillStyle = shade; p.fillRect(-4.5, -27, 1.6, 50)
    p.shadowBlur = 14; p.shadowColor = '#20275299'
    for (const [z, width, depth] of [[4.47, 3, .96], [-13.71, 6.2, .96], [10, 4.7, 1.12], [-.14, 2.73, 1.85], [-22.86, 8.6, 3.11]])
      rect(-4.5, z - width / 2, depth, width, '#1e244525')
    p.shadowBlur = 0
    const glare = p.createLinearGradient(.5, 0, 4.4, 0)
    glare.addColorStop(0, '#fff6ac00'); glare.addColorStop(.68, '#fff5ab43'); glare.addColorStop(1, '#fffef012')
    p.fillStyle = glare; p.fillRect(.5, -27, 4, 50)
  }, 80)
  bumps.count = count
  scene.add(bumps, new Mesh(new PlaneGeometry(9, 50).rotateX(-Math.PI / 2).translate(0, 0, -2), new MeshBasicMaterial({ map })))
}
