import {
  AdditiveBlending, CanvasTexture, Color, DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry,
  RingGeometry, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Texture, TorusGeometry, Vector3, type BufferGeometry, type Scene,
} from 'three'
import type { Attack } from '../characters/avatars'
import { clamp, smooth } from '../characters/doll/poses'
import { heart, leaf, moon, petal, plate, star, turned } from './sculpt'

export type Motif = 'star' | 'heart' | 'petal' | 'moon' | 'note' | 'orange' | 'leaf' | 'bubble' | 'flame' | 'shard' | 'shuriken'

const cuts: Record<Motif, () => BufferGeometry> = {
  star: () => plate(star(.1), .03, .008), heart: () => plate(heart(.06), .03, .01), petal: () => plate(petal(.12), .01, .003),
  moon: () => plate(moon(.09), .03, .008), leaf: () => plate(leaf(.12), .01, .003), bubble: () => new SphereGeometry(.07, 12, 8),
  orange: () => turned([[0, .06], [.055, .045], [.07, 0], [.055, -.045], [0, -.06]], { segments: 10 }),
  note: () => plate(star(.085, 4, .3), .02, .006),
  flame: () => plate(leaf(.13), .03, .012), shard: () => plate(star(.1, 3, .5), .012, .002), shuriken: () => plate(star(.12, 4, .3), .02, .006),
}

interface Particle { at: Vector3; speed: Vector3; age: number; life: number; size: number; spin: number }

/** Confetti-like pieces drawn with one instanced mesh per shape. */
function createSparks(scene: Scene, capacity = 70) {
  const pools = new Map<Motif, { mesh: InstancedMesh; items: Particle[]; next: number }>()
  const dummy = new Object3D()
  const paint = new Color()

  function pool(motif: Motif) {
    let entry = pools.get(motif)
    if (!entry) {
      const material = new MeshBasicMaterial({ transparent: motif === 'bubble', opacity: motif === 'bubble' ? .55 : 1, side: DoubleSide })
      const mesh = new InstancedMesh(cuts[motif](), material, capacity)
      mesh.frustumCulled = false
      mesh.count = 0
      scene.add(mesh)
      pools.set(motif, entry = { mesh, items: [], next: 0 })
    }
    return entry
  }

  return {
    burst(motif: Motif, at: Vector3, colors: string[], amount: number, force = 2.4) {
      const entry = pool(motif)
      for (let i = 0; i < amount; i++) {
        const a = Math.PI * 2 * (i + Math.random() * .7) / amount
        const up = Math.random() * 1.5 - .35
        const slot = entry.next++ % capacity
        entry.items[slot] = {
          at: at.clone(), speed: new Vector3(Math.cos(a), up, Math.sin(a) * .7).multiplyScalar(force * (.5 + Math.random() * .7)),
          age: 0, life: .45 + Math.random() * .45, size: .7 + Math.random() * .8, spin: Math.random() * 12 - 6,
        }
        entry.mesh.setColorAt(slot, paint.set(colors[i % colors.length]))
      }
      entry.mesh.count = Math.min(capacity, entry.next)
      if (entry.mesh.instanceColor) entry.mesh.instanceColor.needsUpdate = true
    },
    update(dt: number) {
      for (const { mesh, items } of pools.values()) {
        if (!mesh.count) continue
        let alive = false
        items.forEach((item, i) => {
          item.age += dt
          const left = 1 - item.age / item.life
          if (left > 0) alive = true
          item.speed.multiplyScalar(1 - 1.8 * dt)
          item.speed.y -= 3.4 * dt
          item.at.addScaledVector(item.speed, dt)
          dummy.position.copy(item.at)
          dummy.rotation.set(item.spin * item.age, item.spin * item.age * .7, item.spin * item.age)
          dummy.scale.setScalar(left > 0 ? item.size * Math.min(1, left * 2.2) : 0)
          dummy.updateMatrix()
          mesh.setMatrixAt(i, dummy.matrix)
        })
        mesh.instanceMatrix.needsUpdate = true
        mesh.visible = alive
      }
    },
    dispose() {
      for (const { mesh } of pools.values()) {
        mesh.geometry.dispose()
        ;(mesh.material as MeshBasicMaterial).dispose()
        mesh.dispose()
        scene.remove(mesh)
      }
      pools.clear()
    },
  }
}

function numberTexture(text: string, color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const pen = canvas.getContext('2d')!
  pen.font = '900 88px system-ui, sans-serif'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.lineJoin = 'round'
  pen.lineWidth = 22
  pen.strokeStyle = '#4b2347'
  pen.strokeText(text, 128, 66)
  pen.lineWidth = 9
  pen.strokeStyle = '#fff'
  pen.strokeText(text, 128, 66)
  pen.fillStyle = color
  pen.fillText(text, 128, 66)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function glowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const pen = canvas.getContext('2d')!
  const paint = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
  paint.addColorStop(0, 'rgb(255 255 255)')
  paint.addColorStop(.35, 'rgb(255 255 255 / .55)')
  paint.addColorStop(1, 'rgb(255 255 255 / 0)')
  pen.fillStyle = paint
  pen.fillRect(0, 0, 64, 64)
  return new CanvasTexture(canvas)
}

/** Everything that flies, flashes or pops during a hit. */
export function createEffects(scene: Scene) {
  const sparks = createSparks(scene)
  const textures = new Map<string, Texture>()
  const texture = (key: string, make: () => Texture) => {
    let value = textures.get(key)
    if (!value) textures.set(key, value = make())
    return value
  }
  const live: { age: number; life: number; node: Object3D; step: (p: number, node: Object3D) => void }[] = []

  function release(node: Object3D) {
    scene.remove(node)
    node.traverse(child => {
      if (child instanceof Mesh) child.geometry.dispose()
      if (child instanceof Mesh || child instanceof Sprite) child.material.dispose()
    })
  }
  function spawn(node: Object3D, life: number, step: (p: number, node: Object3D) => void) {
    step(0, node)
    scene.add(node)
    live.push({ age: 0, life, node, step })
  }
  const glow = (color: string, size: number, opacity = 1) => {
    const sprite = new Sprite(new SpriteMaterial({ map: texture('glow', glowTexture), color, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity }))
    sprite.scale.setScalar(size)
    return sprite
  }
  const flat = (color: string, opacity = 1) => new MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: DoubleSide, depthWrite: opacity === 1 })

  return {
    burst: sparks.burst,
    ring(at: Vector3, color: string, size: number) {
      const ring = new Mesh(new RingGeometry(.8, 1, 40), flat(color, .9))
      ring.position.copy(at)
      spawn(ring, .32, p => {
        ring.scale.setScalar(size * (.15 + .85 * smooth(0, 1, p)))
        ring.material.opacity = .9 * (1 - p)
      })
    },
    flash(at: Vector3, color: string, size: number) {
      const sprite = glow(color, size)
      sprite.position.copy(at)
      spawn(sprite, .2, p => { sprite.material.opacity = 1 - p })
    },
    number(at: Vector3, text: string, color: string, big: boolean) {
      const sprite = new Sprite(new SpriteMaterial({ map: texture(text + color, () => numberTexture(text, color)), depthTest: false, transparent: true }))
      sprite.renderOrder = 9
      spawn(sprite, .8, p => {
        const pop = p < .16 ? smooth(0, .16, p) * 1.25 : 1.25 - .25 * smooth(.16, .3, p)
        sprite.scale.set(pop * (big ? 1.15 : .82), pop * (big ? .575 : .41), 1)
        sprite.position.set(at.x, at.y + .45 * smooth(0, 1, p), at.z + .3)
        sprite.material.opacity = 1 - smooth(.7, 1, p)
      })
    },
    /** Crescent left by a swing. `direction` is 1 when the hero attacks and -1 for the opponent. */
    slash(at: Vector3, color: string, direction: number, turn: number) {
      const shape = new Group()
      const layer = (radius: number, paint: string, opacity: number, z: number) => {
        const mesh = new Mesh(plate(moon(radius), .001, 0), flat(paint, opacity))
        mesh.position.z = z
        shape.add(mesh)
      }
      layer(.86, color, .85, 0)
      layer(.76, '#ffffff', .95, .01)
      shape.position.copy(at)
      spawn(shape, .22, p => {
        shape.rotation.set(-.2, direction > 0 ? Math.PI : 0, turn + direction * (1.1 - 2.2 * smooth(0, .8, p)))
        shape.scale.set(.75 + .45 * p, (.75 + .45 * p) * (1 - .75 * p), 1)
      })
    },
    /** Sends the attack across the stage in `time` seconds. */
    launch(kind: Attack | 'magic', from: Vector3, to: Vector3, colors: string[], time: number, motif: Motif, big: boolean) {
      const [main, pale] = colors
      const size = big ? 1.35 : 1
      if (kind === 'sound') {
        for (let i = 0; i < 3; i++) {
          const ring = new Mesh(new TorusGeometry(.32, .035, 8, 32), flat(i % 2 ? pale : main))
          spawn(ring, time + i * .05, p => {
            const q = clamp((p * (time + i * .05) - i * .05) / time)
            ring.visible = q > 0
            ring.position.lerpVectors(from, to, q)
            ring.rotation.y = Math.PI / 2 - .25
            ring.scale.setScalar(size * (.35 + q * 1.25))
          })
        }
        return
      }
      if (kind === 'bubble') {
        for (let i = 0; i < (big ? 9 : 6); i++) {
          const bubble = new Group()
          const r = .07 + (i * 37 % 10) * .011
          bubble.add(new Mesh(new SphereGeometry(r, 18, 12), flat(i % 3 ? '#c9f6ff' : pale, .42)))
          const shine = new Mesh(new SphereGeometry(r * .26, 8, 6), flat('#ffffff'))
          shine.position.set(-r * .4, r * .45, r * .75)
          bubble.add(shine)
          const delay = i * .02
          spawn(bubble, time + delay, p => {
            const q = clamp((p * (time + delay) - delay) / time)
            bubble.visible = q > 0
            bubble.position.lerpVectors(from, to, q)
            bubble.position.y += Math.sin(q * 6 + i * 2) * .16 + (i % 3 - 1) * .13 * q
            bubble.position.z += Math.cos(i * 1.7) * .2 * q
          })
        }
        return
      }
      const orb = new Group()
      if (kind === 'palm') {
        orb.add(new Mesh(new SphereGeometry(.17 * size, 20, 14), flat(pale)))
        for (let i = 0; i < 2; i++) {
          const ring = new Mesh(new TorusGeometry(.26 * size, .025, 8, 30), flat(main))
          ring.rotation.set(i ? 1.1 : -1.1, .4, 0)
          orb.add(ring)
        }
      } else {
        const shape = motif === 'shuriken' ? star(.3 * size, 4, .3) : star(.2 * size)
        const core = new Mesh(plate(shape, .08, .02), flat(motif === 'shuriken' ? '#6d7ab0' : kind === 'magic' ? pale : '#ffe27a'))
        orb.add(core)
      }
      orb.add(glow(main, 1.15 * size, .8))
      let trail = 0
      spawn(orb, time, p => {
        orb.position.lerpVectors(from, to, p * p * (1.6 - .6 * p))
        orb.position.y += Math.sin(p * Math.PI) * (kind === 'palm' ? .04 : .28)
        orb.rotation.z = -p * 9
        if (p > trail) {
          trail = p + .16
          sparks.burst(motif, orb.position, colors, 3, .7)
        }
      })
    },
    update(dt: number) {
      sparks.update(dt)
      for (let i = live.length - 1; i >= 0; i--) {
        const item = live[i]
        item.age += dt
        if (item.age < item.life) item.step(item.age / item.life, item.node)
        else {
          release(item.node)
          live.splice(i, 1)
        }
      }
    },
    clear() {
      for (const item of live.splice(0)) release(item.node)
      sparks.dispose()
    },
    dispose() {
      this.clear()
      for (const value of textures.values()) value.dispose()
      textures.clear()
    },
  }
}

/** Soft contact shadow that follows a character. */
export function createShadow(size = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const pen = canvas.getContext('2d')!
  const paint = pen.createRadialGradient(32, 32, 6, 32, 32, 31)
  paint.addColorStop(0, 'rgb(74 34 84 / .5)')
  paint.addColorStop(.6, 'rgb(74 34 84 / .36)')
  paint.addColorStop(1, 'rgb(74 34 84 / 0)')
  pen.fillStyle = paint
  pen.fillRect(0, 0, 64, 64)
  const map = new CanvasTexture(canvas)
  const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  const mesh = new Mesh(new PlaneGeometry(size, size), material)
  mesh.rotation.x = -Math.PI / 2
  return {
    mesh,
    follow(x: number, ground: number, z: number, height: number) {
      mesh.position.set(x, ground + .012, z)
      mesh.scale.setScalar(1 - clamp(height * .5, 0, .6))
      material.opacity = 1 - clamp(height * .5, 0, .75)
    },
    dispose() {
      mesh.geometry.dispose()
      material.dispose()
      map.dispose()
    },
  }
}
