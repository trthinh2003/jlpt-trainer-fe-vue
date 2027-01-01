import { Color, DoubleSide, Group, InstancedMesh, MeshBasicMaterial, Object3D, Vector3, type BufferGeometry } from 'three'
import type { Hero, Look } from '@/features/characters/avatars'
import { designs } from '@/features/characters/doll/designs'
import { createDoll } from '@/features/characters/doll/doll'
import { blinking, cheer, idle, settle, triumph, type Pose } from '@/features/characters/doll/poses'
import { createEffects, createShadow } from '@/shared/engine/effects'
import { clamp, pulse, smooth } from '@/shared/engine/math'
import { ball, fade, heart, lock, plate, releaseTree, Sculpt, star, surface, turned, type P3 } from '@/shared/engine/sculpt'
import { createInk, inked } from '@/shared/engine/toon'
import { createView } from '@/shared/engine/view'
import { createCritters } from './critters'
import { createSpecies, species } from './flowers'
import type { GardenState } from './garden'
import { createYard, plots } from './yard'

/** Where the gardener stands to reach each bed. Every spot looks at the bed from the side, so the face stays in view. */
const spots: [number, number][] = [[-.62, 1.02], [-1.95, -.9], [0, -1.95], [0, -1.95], [1.95, -.9], [.62, 1.02]]
const center: [number, number] = [0, .5]
const side = [{ x: -.34, z: .14, size: .7, turn: .5 }, { x: .34, z: .1, size: .66, turn: -.5 }]

const spring = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.cos(t * 7) * Math.exp(-5.2 * t) * (1 - t)

function wateringCan() {
  const art = new Sculpt()
  const mint = fade('#a5f0e2', '#58c9bd', -.1, -.36)
  art.add(turned([[0, -.1], [.12, -.1], [.135, -.13], [.16, -.34], [.15, -.37], [0, -.37]], { segments: 26 }), mint, { at: [0, 0, .06] }, surface.cloth)
  art.add(turned([[.128, -.135], [.142, -.15], [.146, -.18], [.136, -.19]], { segments: 26 }), '#fffaf0', { at: [0, 0, .06] })
  art.add(lock([[0, -.32, .18], [0, -.27, .32], [0, -.14, .42]], [.045, .032, .028], { flat: 1, around: [9, 0, 0], steps: 10 }), mint, {}, surface.cloth)
  art.add(turned([[0, .03], [.075, .025], [.03, -.04]], { segments: 18 }), '#ffd76a', { at: [0, -.12, .445], turn: [.72, 0, 0] })
  art.add(lock([[0, -.12, -.04], [0, .03, -.06], [0, .045, .08], [0, -.1, .16]], [.022, .024, .024, .022], { flat: 1, around: [9, 0, 0], steps: 14 }), '#ffd76a')
  for (const x of [-1, 1]) art.add(plate(heart(.045), .02, .006), '#ff86a8', { at: [x * .156, -.26, .06], turn: [0, x * Math.PI / 2, 0] }, surface.gem)
  return art
}

const dropShape = () => turned([[0, .17], [.03, .1], [.085, 0], [.075, -.06], [.04, -.095], [0, -.105]], { segments: 18, smooth: 16 })

/** Draws the garden and reports nothing back. The page owns the words and the score. */
export function createGardenScene(canvas: HTMLCanvasElement, hero: Hero, look: Look, lost: () => void) {
  const view = createView(canvas, { frame: { width: 8, height: 5, distance: 11.3 }, update, lost })
  const { scene, camera } = view
  camera.position.set(0, 3.3, 10.4)
  camera.lookAt(0, 1.3, -.6)
  camera.updateMatrixWorld()

  const yard = createYard(scene)
  const ink = createInk(.0065)
  const critters = createCritters(scene, ink)
  const beds = species.map((kind, i) => {
    const shape = createSpecies(kind, ink)
    const bed = new Group()
    bed.position.set(plots[i][0], .17, plots[i][1])
    const plants = [shape.grow(), shape.grow(), shape.grow()]
    side.forEach(({ x, z, size, turn }, k) => {
      plants[k + 1].node.position.set(x, -.03, z)
      plants[k + 1].node.scale.setScalar(size)
      plants[k + 1].node.rotation.y = turn * .5
    })
    for (const plant of plants) bed.add(plant.node)
    scene.add(bed)
    return { kind, bed, plants, open: 0, want: 0, full: true, sag: 0, limp: false, shake: 0 }
  })

  const doll = createDoll(hero, { ...look, attack: 'palm' })
  const can = inked(wateringCan().build()!, ink)
  doll.joints.weapon.add(can)
  doll.hands?.R.hold()
  const shadow = createShadow(1.35)
  const effects = createEffects(scene)
  const position = doll.root.position
  position.set(center[0], 0, center[1])
  scene.add(doll.root, shadow.mesh)

  const thirst = inked(new Sculpt().add(dropShape(), fade('#d6f6ff', '#58b8f2', .14, -.1), {}, surface.gem)
    .add(ball(.02, .028, .012), '#ffffff', { at: [-.03, .0, .075] }).build()!, ink)
  thirst.visible = false
  scene.add(thirst)

  const dummy = new Object3D()
  const tint = new Color()
  function flock(shape: BufferGeometry, color: string, count: number) {
    const mesh = new InstancedMesh(shape, new MeshBasicMaterial({ color, side: DoubleSide }), count)
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  }
  function place(mesh: InstancedMesh, i: number, x: number, y: number, z: number, size: number, turn: P3 = [0, 0, 0]) {
    dummy.position.set(x, y, z)
    dummy.rotation.set(...turn)
    dummy.scale.setScalar(size)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
  }
  const drops = flock(ball(.026, .04, .026, 2, 8), '#8fdcff', 26)
  const sparkle = flock(plate(star(.055, 4, .32), .004, 0), '#fff6bd', beds.length * 3)
  const wings = flock(plate(heart(.062), .002, 0), '#ffffff', beds.length * 2)
  beds.forEach((_, i) => { for (const k of [0, 1]) wings.setColorAt(i * 2 + k, tint.set(['#ff9cc4', '#ffd35c', '#8fd0ff'][i % 3])) })

  let state: GardenState | null = null
  let route: [number, number][] = []
  let clock = 0
  let aspect = 0
  /** Seconds since the gardener reached the bed with an answer. */
  let act = 0
  let party = 0

  function send([x, z]: [number, number]) {
    // The middle spot is behind two beds, so it is reached through the gap between them.
    const back = (at: number) => at < -1.6
    route = back(z) !== back(position.z) ? [[0, -.8], [x, z]] : [[x, z]]
  }

  const topOf = (i: number) => new Vector3(plots[i][0], .17 + species[i].height, plots[i][1])

  function grow(bed: typeof beds[number], i: number, dt: number) {
    const before = bed.open
    bed.open = dt < 0 ? bed.want : bed.want < bed.open ? bed.want : Math.min(bed.want, bed.open + dt / 1.7)
    if (dt >= 0 && before < .42 && bed.open >= .42) {
      const at = topOf(i)
      effects.flash(at, bed.kind.colors[0], 1.7)
      effects.burst('petal', at, bed.kind.colors, bed.full ? 22 : 12, 2)
      critters.cheer(2.4)
      if (bed.full) effects.burst('star', at, ['#ffe98a', '#ffffff'], 9, 2.4)
    }
    bed.sag += ((bed.limp ? 1 : 0) - bed.sag) * (dt < 0 ? 1 : 1 - Math.exp(-5 * dt))
    bed.shake = Math.max(0, bed.shake - Math.max(0, dt))
    bed.plants.forEach((plant, k) => {
      const p = k && !bed.full ? 0 : clamp((bed.open - k * .1) / .8)
      const height = spring(smooth(.05, .75, p))
      const wide = smooth(.05, .4, p)
      const flower = spring(clamp((p - .38) / .62))
      const sway = .035 * Math.sin(clock * 1.5 + i + k) + .16 * Math.sin(bed.shake * 26) * bed.shake
      plant.sprout.visible = p < .3
      plant.sprout.scale.setScalar(Math.max(.001, 1 - smooth(.05, .28, p)))
      plant.sprout.rotation.set(.35 * bed.sag, 0, (k % 2 ? 1 : -1) * 1.05 * bed.sag + sway * 1.6)
      plant.stalk.visible = p > .05
      plant.stalk.scale.set(Math.max(.001, wide), Math.max(.001, height), Math.max(.001, wide))
      plant.stalk.rotation.z = sway
      plant.head.visible = flower > .01
      plant.head.scale.setScalar(Math.max(.001, flower))
      plant.head.rotation.z = -1.5 * (1 - flower) + sway
    })
  }

  function rain(pouring: boolean, dt: number) {
    drops.visible = pouring && dt >= 0
    if (!drops.visible || !state) return
    const from = can.localToWorld(new Vector3(0, -.13, .47))
    const [x, z] = plots[state.current]
    for (let i = 0; i < drops.count; i++) {
      const t = (clock * 2.1 + i / drops.count) % 1
      const a = i * 2.4
      const r = .06 + .3 * (i * 7 % 10) / 10
      const reach = Math.min(1, t * 1.05)
      place(drops, i, from.x + (x + Math.sin(a) * r - from.x) * reach, from.y + (.18 - from.y) * t * t + .1 * Math.sin(Math.PI * t) * (1 - t), from.z + (z + Math.cos(a) * r - from.z) * reach, 1 - .3 * t)
    }
    drops.instanceMatrix.needsUpdate = true
  }

  function flutter(dt: number) {
    beds.forEach((bed, i) => {
      const [x, z] = plots[i]
      const open = bed.open >= 1
      for (let k = 0; k < 3; k++) {
        const beat = dt < 0 ? .8 : Math.max(0, Math.sin(clock * 2.3 + i * 1.7 + k * 2.1))
        place(sparkle, i * 3 + k, x + Math.sin(k * 2.1 + i) * .52, .55 + k * .3 + .05 * Math.sin(clock + k), z + .35, open && bed.full ? beat : 0, [0, 0, clock * .5 + k])
      }
      const a = clock * .7 + i * 1.9
      const size = smooth(.9, 1, bed.open)
      for (const k of [0, 1])
        place(wings, i * 2 + k, x + Math.sin(a) * .62, .62 + species[i].height + .16 * Math.sin(a * 2.3), z + .28 + Math.cos(a) * .3, size, [-.6, (k ? 1 : -1) * (.35 + .9 * Math.abs(Math.sin(clock * 10 + i))), k ? -1.35 : 1.35])
    })
    sparkle.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = true
  }

  function walk(dt: number) {
    let left = dt < 0 ? Infinity : dt * (state?.phase === 'told' ? 5.4 : 3.3)
    let heading: number | null = null
    while (route.length && left > 0) {
      const [x, z] = route[0]
      const dx = x - position.x
      const dz = z - position.z
      const length = Math.hypot(dx, dz)
      if (length > .02) heading = Math.atan2(dx, dz)
      if (length <= left) {
        position.x = x
        position.z = z
        left -= length
        route.shift()
      } else {
        position.x += dx / length * left
        position.z += dz / length * left
        left = 0
      }
    }
    return heading
  }

  function turnTo(angle: number, dt: number) {
    const { rotation } = doll.root
    const gap = Math.atan2(Math.sin(angle - rotation.y), Math.cos(angle - rotation.y))
    rotation.y += gap * (dt < 0 ? 1 : 1 - Math.exp(-11 * dt))
  }

  function update(dt: number) {
    if (camera.aspect !== aspect) {
      aspect = camera.aspect
      plots.forEach(([x, z], i) => {
        const at = new Vector3(x, .02, z + .5).project(camera)
        canvas.parentElement!.style.setProperty('--x' + i, (1 + at.x) * 50 + '%')
        canvas.parentElement!.style.setProperty('--y' + i, (1 - at.y) * 50 + '%')
      })
    }
    const elapsed = Math.max(0, dt)
    clock += elapsed
    const heading = walk(dt)
    const walking = heading !== null && dt >= 0
    const told = state?.phase === 'told' && !walking
    const right = !!state?.last?.right
    const bed = state && state.phase !== 'done' ? beds[state.current] : null
    if (told) act = dt < 0 ? 1.5 : act + elapsed
    const pour = told && right ? smooth(.05, .3, act) * (1 - smooth(1.2, 1.5, act)) : 0
    if (told && bed && act > .5) {
      if (right) bed.want = 1
      bed.limp = !right
    }
    const done = state?.phase === 'done' && !walking
    if (done) {
      party += elapsed
      critters.cheer(1)
    }

    let pose: Pose
    if (done) {
      const age = dt < 0 ? 1.2 : party
      pose = designs[hero].boy ? triumph(age) : cheer(age)
    } else pose = idle(clock, designs[hero].stance)
    pose.viewer = 0
    if (!done) {
      pose.armR = [-.42 - .78 * pour, 0, -.3 + .22 * pour]
      pose.foreR = [-.62 + .22 * pour, 0, 0]
      pose.weapon = [1.02 + 1.12 * pour, 0, .26 - .2 * pour]
    }
    if (walking) {
      const swing = Math.sin(clock * 13)
      pose.legL = [swing * .6, 0, 0]
      pose.legR = [-swing * .6, 0, 0]
      pose.shinL = [Math.max(0, -swing) * .8, 0, 0]
      pose.shinR = [Math.max(0, swing) * .8, 0, 0]
      pose.armL = [-swing * .5, 0, .28]
      pose.handL = undefined
      pose.fingersL = 'relax'
      pose.foreL = [-.4, 0, 0]
      pose.hips = [0, 0, 0]
      pose.torso = [.06, 0, .03 * swing]
      pose.lift = Math.abs(swing) * .07
      turnTo(heading, dt)
    } else if (state && !done) {
      const [x, z] = plots[state.current]
      turnTo(Math.atan2(x - position.x, z + .3 - position.z), dt)
    } else turnTo(done ? pose.spin ?? 0 : 0, done ? -1 : dt)
    if (told && !right) {
      const k = pulse(act, .3, 2.2)
      pose.torso = [.12 * k, 0, 0]
      pose.head = [.16 * k, .16 * Math.sin(act * 9) * k, 0]
    }
    position.y = pose.lift ?? 0
    settle(doll, pose, dt, 15)
    can.visible = !done
    doll.express(done ? 'joy' : told && act < 2.4 ? right ? act > .7 ? 'joy' : 'smile' : 'sad' : blinking(clock) ?? pose.mood ?? 'calm')
    shadow.follow(position.x, .03, position.z, position.y)

    beds.forEach((item, i) => grow(item, i, dt))
    thirst.visible = state?.phase === 'asking'
    if (thirst.visible && state) {
      const [x, z] = plots[state.current]
      thirst.position.set(x, .92 + .06 * Math.sin(clock * 3), z + .1)
      thirst.rotation.y = .5 * Math.sin(clock * 1.4)
    }
    rain(pour > .85, dt)
    flutter(dt)
    yard.update(clock)
    critters.update(clock, dt)
    if (done && elapsed && party < 4 && Math.floor(party / .3) !== Math.floor((party - elapsed) / .3)) {
      const i = Math.floor(party / .3) % beds.length
      effects.burst('petal', topOf(i), beds[i].kind.colors, 14, 2.4)
    }
    if (elapsed) effects.update(elapsed)
  }

  return {
    /** Without a state the garden stands in full bloom, as an invitation. */
    show(next: GardenState | null) {
      const fresh = !state || !next || state.phase === 'done'
      const moved = fresh || state!.current !== next!.current
      state = next
      act = 0
      party = 0
      beds.forEach((bed, i) => {
        const plant = next?.bed[i]
        const pending = next?.phase === 'told' && i === next.current
        bed.full = plant ? !plant.slips : true
        if (!pending) {
          bed.want = plant ? Number(plant.bloomed) : Number(!next)
          bed.limp = !!plant?.slips && !plant.bloomed
        }
        if (fresh) {
          bed.open = bed.want
          bed.sag = 0
        }
      })
      if (!next || next.phase === 'done') send(center)
      else if (moved) send(spots[next.current])
      view.draw()
    },
    /** Wiggles a flower the player has touched. */
    poke(index: number) {
      beds[index].shake = .7
      effects.burst('petal', topOf(index), beds[index].kind.colors, 5, 1.2)
    },
    setStill(still: boolean) {
      if (still) effects.clear()
      view.setStill(still)
    },
    dispose() {
      effects.dispose()
      for (const { bed } of beds) releaseTree(bed)
      releaseTree(thirst)
      for (const mesh of [drops, sparkle, wings]) {
        mesh.geometry.dispose()
        ;(mesh.material as MeshBasicMaterial).dispose()
        mesh.dispose()
      }
      ink.body.dispose()
      ink.outline?.dispose()
      critters.dispose()
      yard.dispose()
      shadow.dispose()
      doll.dispose()
      view.dispose()
    },
  }
}
