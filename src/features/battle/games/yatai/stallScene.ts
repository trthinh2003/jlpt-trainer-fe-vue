import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader, Vector3, type Texture } from 'three'
import type { Hero, Look } from '@/features/characters/avatars'
import { designs } from '@/features/characters/doll/designs'
import { createDoll, type Puppet } from '@/features/characters/doll/doll'
import type { Mood } from '@/features/characters/doll/face'
import { blinking, cheer, idle, settle, triumph, type Pose } from '@/features/characters/doll/poses'
import { createYokai } from '@/features/characters/yokai'
import { order, sulk, thank, wait } from '@/features/characters/yokai/manners'
import { createEffects, createShadow } from '@/shared/engine/effects'
import { clamp, pulse, smooth } from '@/shared/engine/math'
import { createView } from '@/shared/engine/view'
import { picture, sizeOf } from './art'
import type { DishId } from './dishes'
import type { GuestName } from './guests'
import type { NightState } from './night'
import { counterTop, createStall } from './stall'

const outside = 4.7
const spot = { x: 1.5, z: .42 }
const size = .46

interface Guest {
  name: GuestName
  puppet: Puppet
  shadow: ReturnType<typeof createShadow>
  /** Seconds since the last thing that happened to this guest. */
  since: number
  mood: 'waiting' | 'upset' | 'glad'
  leaving: boolean
}
interface Plate { id: DishId; mesh: Mesh<PlaneGeometry, MeshBasicMaterial>; to: Vector3; scale: number; age: number; delay: number }

/** Draws the stall. The page owns the order, the tray and the coins. */
export function createStallScene(canvas: HTMLCanvasElement, hero: Hero, look: Look, lost: () => void) {
  const view = createView(canvas, { frame: { width: 6.1, height: 3.7, distance: 9 }, update, lost })
  const { scene, camera } = view
  camera.position.set(-.2, 1.95, 9)
  camera.lookAt(-.2, 1.5, 0)

  const stall = createStall(scene)
  const effects = createEffects(scene)
  const keeper = createDoll(hero, { ...look, attack: 'palm' })
  keeper.root.position.set(-1.3, 0, -.12)
  keeper.root.rotation.y = .5
  scene.add(keeper.root)

  const loader = new TextureLoader()
  const textures = new Map<string, Texture>()
  const shape = new PlaneGeometry(1, 1).translate(0, .5, 0)
  const food = new Group()
  scene.add(food)
  let plates: Plate[] = []
  let flying: Plate[] = []

  let state: NightState | null = null
  let guest: Guest | null = null
  let departing: Guest | null = null
  let clock = 0
  let speaking = false
  let party = 0
  let glad = 0

  function textureOf(id: DishId) {
    const url = picture(id)
    if (!url) return null
    let texture = textures.get(url)
    if (!texture) {
      texture = loader.load(url, () => view.draw())
      texture.colorSpace = SRGBColorSpace
      textures.set(url, texture)
    }
    return texture
  }
  function release(plate: Plate) {
    food.remove(plate.mesh)
    plate.mesh.material.dispose()
  }
  function dismiss(item: Guest | null) {
    if (!item) return
    scene.remove(item.puppet.root, item.shadow.mesh)
    item.puppet.dispose()
    item.shadow.dispose()
  }
  function invite(name: GuestName): Guest {
    const puppet = createYokai(name)
    const shadow = createShadow(1.35)
    puppet.root.position.set(outside, 0, spot.z)
    scene.add(puppet.root, shadow.mesh)
    return { name, puppet, shadow, since: 0, mood: 'waiting', leaving: false }
  }

  /** Lines the dishes up along the counter, one overlapping row per dish. */
  function lay(tray: NightState['tray']) {
    const rows = (Object.entries(tray) as [DishId, number][])
    const gap = .16
    const widths = rows.map(([id, n]) => size * Math.max(.8, sizeOf(id)) + gap * (n - 1))
    const room = widths.reduce((sum, width) => sum + width, 0)
    const fit = Math.min(1, 2.2 / Math.max(.01, room))
    let x = -1.18 - room * fit / 2
    const old = plates
    plates = []
    rows.forEach(([id, n], row) => {
      for (let i = 0; i < n; i++) {
        const known = old.findIndex(plate => plate.id === id)
        const plate = known >= 0 ? old.splice(known, 1)[0] : serveUp(id)
        plate.to.set(x + (size * Math.max(.8, sizeOf(id)) / 2 + gap * i) * fit, counterTop, .8 + i * .012)
        plate.scale = size * sizeOf(id) * (.55 + .45 * fit)
        plate.mesh.renderOrder = row * 10 + i
        plates.push(plate)
      }
      x += widths[row] * fit
    })
    old.forEach(release)
  }
  function serveUp(id: DishId): Plate {
    const mesh = new Mesh(shape, new MeshBasicMaterial({ map: textureOf(id), transparent: true, alphaTest: .02, depthWrite: false }))
    food.add(mesh)
    return { id, mesh, to: new Vector3(), scale: size, age: 0, delay: 0 }
  }

  function walk(item: Guest, target: number, dt: number) {
    const { position } = item.puppet.root
    const gap = target - position.x
    if (dt < 0) position.x = target
    else position.x += Math.sign(gap) * Math.min(Math.abs(gap), dt * 3.6)
    return Math.abs(target - position.x) > .01 ? Math.sign(gap) : 0
  }

  function act(item: Guest, dt: number) {
    const { puppet, shadow } = item
    const heading = walk(item, item.leaving ? outside : spot.x, dt)
    const t = item.since += Math.max(0, dt)
    let pose: Pose
    let mood: Mood
    let turn = -.52
    if (heading) {
      const swing = Math.sin(clock * 13)
      pose = {
        ...idle(clock), hips: [0, 0, 0], torso: [.06, 0, .04 * swing], head: [0, 0, -.03 * swing], lift: Math.abs(swing) * .07,
        legL: [swing * .6, 0, 0], legR: [-swing * .6, 0, 0], shinL: [Math.max(0, -swing) * .8, 0, 0], shinR: [Math.max(0, swing) * .8, 0, 0],
        handL: undefined, armL: [-swing * .5, 0, .28], armR: [swing * .5, 0, -.28], foreL: [-.4, 0, 0], foreR: [-.4, 0, 0],
      }
      mood = item.mood === 'glad' ? 'joy' : 'smile'
      turn = heading * 1.2
    } else if (item.mood === 'glad') {
      pose = thank(item.name, t + .12)
      mood = 'joy'
    } else {
      const blink = blinking(t + .8)
      if (speaking) {
        pose = order(item.name, t)
        mood = blink ?? (Math.sin(clock * 15) > 0 ? 'smile' : 'calm')
      } else if (item.mood === 'upset' && t < 2.6) {
        pose = sulk(item.name, t, pulse(t, .2, 2.6))
        mood = 'sad'
      } else {
        pose = wait(item.name, t)
        mood = blink ?? 'calm'
      }
    }
    const { rotation } = puppet.root
    rotation.y += (turn - rotation.y) * (dt < 0 ? 1 : 1 - Math.exp(-9 * dt))
    pose.viewer = 0
    puppet.root.position.y = pose.lift ?? 0
    settle(puppet, pose, dt, 14)
    puppet.express(mood)
    shadow.follow(puppet.root.position.x, 0, spot.z, puppet.root.position.y)
    return heading
  }

  function keep(dt: number) {
    const done = state?.phase === 'done'
    let pose: Pose
    let mood: Mood
    const upset = guest?.mood === 'upset' && guest.since < 1.8
    if (done || glad > 0 && !upset) {
      pose = done ? { ...(designs[hero].boy ? triumph(party) : cheer(party)), spin: 0 } : idle(clock, 'proud')
      mood = 'joy'
    } else {
      pose = idle(clock, designs[hero].stance, guest ? [.024, 0] : undefined)
      if (speaking && guest) pose.eyes = [.032, .002]
      if (upset) pose.head = [.12, -.1, .14]
      mood = upset ? 'sad' : blinking(clock) ?? 'smile'
    }
    if (!state) {
      // Waves with the near hand, so the hair does not hide it.
      pose.fingersR = 'open'
      pose.armR = [-.28, .6, -1.2]
      pose.foreR = [-.35, 0, -.82 + .24 * Math.sin(clock * 6)]
      pose.armL = [-.05, -.1, .3]
      pose.handL = undefined
      pose.fingersL = 'relax'
      pose.foreL = [-.4, 0, -.15]
    }
    pose.viewer = 0
    // One hand rests on the counter while a guest is there.
    if (state && !done) {
      pose.armR = [-.55, 0, -.24]
      pose.foreR = [-.75, 0, .1]
    }
    keeper.root.position.y = done ? pose.lift ?? 0 : .06
    settle(keeper, pose, dt, 14)
    keeper.express(mood)
  }

  function update(dt: number) {
    const elapsed = Math.max(0, dt)
    clock += elapsed
    glad = Math.max(0, glad - elapsed)
    party = state?.phase === 'done' ? party + elapsed : 0
    stall.update(clock)
    keep(dt)
    if (departing && !act(departing, dt)) {
      dismiss(departing)
      departing = null
    }
    if (guest) act(guest, dt)

    for (const plate of plates) {
      plate.age = dt < 0 ? 1 : plate.age + elapsed
      const pop = plate.age > .3 ? 1 : 1.18 * smooth(0, .18, plate.age) - .18 * smooth(.18, .3, plate.age)
      plate.mesh.position.lerp(plate.to, dt < 0 || plate.age < elapsed * 1.5 ? 1 : 1 - Math.exp(-16 * elapsed))
      plate.mesh.scale.setScalar(Math.max(.001, plate.scale * pop))
    }
    flying = flying.filter(plate => {
      plate.age += elapsed
      const p = clamp((plate.age - plate.delay) / .6)
      if (dt < 0 || p >= 1) {
        release(plate)
        return false
      }
      plate.mesh.position.lerpVectors(plate.to, new Vector3(spot.x - .12, 1.12, .95), smooth(0, 1, p))
      plate.mesh.position.y += Math.sin(Math.PI * p) * .7
      plate.mesh.scale.setScalar(plate.scale * (1 - .75 * smooth(.6, 1, p)))
      return true
    })
    if (elapsed) {
      const beat = (every: number) => Math.floor(clock / every) !== Math.floor((clock - elapsed) / every)
      if (speaking && guest && beat(.5)) effects.burst('note', new Vector3(spot.x - .42, 1.75, .9), ['#ffe38a', '#ffffff'], 1, .8)
      if (guest?.mood === 'glad' && guest.since < 1.5 && beat(.3)) effects.burst('heart', new Vector3(spot.x, 2.1, .6), ['#ff8fb3', '#ffd1e0'], 4, 1.4)
      if (state?.phase === 'done' && party < 4 && beat(.35)) effects.burst('star', new Vector3(-1.3 + Math.sin(clock * 3) * 1.6, 2.4, .8), ['#ffe27a', '#ffb0cf', '#9fe8ff'], 9, 2)
      effects.update(elapsed)
    }
  }

  return {
    /** Without a state the stall waits for its first guest. */
    show(next: NightState | null) {
      const before = state
      state = next
      const visit = next && next.phase !== 'done' ? next.visits[next.current] : null
      if (guest && guest.name !== visit?.guest) {
        dismiss(departing)
        departing = guest
        departing.leaving = true
        guest = null
      }
      if (visit) {
        guest ??= invite(visit.guest)
        const fresh = before?.visits[before.current]?.guest === visit.guest ? before : null
        if (next!.phase === 'served' && fresh?.phase === 'asking') {
          flying.forEach(release)
          flying = plates.map((plate, i) => ({ ...plate, age: 0, delay: i * .06 }))
          plates = []
          Object.assign(guest, { mood: 'glad', since: -.45 })
          glad = 2.4
        } else if (next!.reply && next!.reply !== fresh?.reply) Object.assign(guest, { mood: 'upset', since: 0 })
      }
      if (next?.phase !== 'served') lay(next?.tray ?? {})
      view.draw()
    },
    talk(on: boolean) { speaking = on },
    setStill(still: boolean) {
      if (still) effects.clear()
      view.setStill(still)
    },
    dispose() {
      effects.dispose()
      dismiss(guest)
      dismiss(departing)
      for (const plate of [...plates, ...flying]) release(plate)
      for (const texture of textures.values()) texture.dispose()
      shape.dispose()
      keeper.dispose()
      stall.dispose()
      view.dispose()
    },
  }
}
