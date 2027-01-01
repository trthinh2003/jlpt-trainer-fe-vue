import {
  AdditiveBlending, BoxGeometry, Color, DoubleSide, Group, InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry, Vector3, type BufferGeometry,
} from 'three'
import type { Hero, Look } from '@/features/characters/avatars'
import { blinking, settle, type Pose } from '@/features/characters/doll/poses'
import { createEffects, createShadow } from '@/shared/engine/effects'
import { clamp, smooth } from '@/shared/engine/math'
import { leaf, petal, plate, star } from '@/shared/engine/sculpt'
import { createView } from '@/shared/engine/view'
import { topStep, type Phase } from '../../shared/battle'
import { createArch, createGate } from './gate'
import { cheer, createRacer, drive, type Racer } from './kart'
import { laneAt, laneCount, laneWidth, speedFor, type Pace } from './race'
import { createRoad, curveAt, roadPoint } from './road'
import { createScenery } from './scenery'
import type { TrackName } from './trackNames'
import { tracks } from './tracks'

export type Seat = 'chase' | 'cockpit'

const gateAhead = 78
/** The driver can still change lanes until the gate is this close. */
const locked = 5
const gridLanes = [0, 2, 3]
const home = 1

interface Hooks {
  /** The kart went through a gate. The session owns the question and the scoring. */
  pass: (lane: number) => void
  lane: (lane: number | null) => void
  speed: (value: number) => void
  lost: () => void
  /** 3, 2, 1, then 0 when the race starts. */
  count: (left: number | null) => void
}
const beats = [.15, .6, 1.05, 1.5]

/** Pieces that hang in the air, so speed can be felt even on an empty road. */
function createDrift(geometry: BufferGeometry, colors: string[]) {
  const count = 54
  const mesh = new InstancedMesh(geometry, new MeshBasicMaterial({ side: DoubleSide }), count)
  mesh.frustumCulled = false
  const bits = Array.from({ length: count }, (_, i) => ({ x: Math.random() * 34 - 17, y: Math.random() * 8 + .3, z: -Math.random() * 60, spin: Math.random() * 6, color: colors[i % colors.length] }))
  const dummy = new Object3D()
  bits.forEach((bit, i) => mesh.setColorAt(i, new Color(bit.color)))
  return {
    mesh,
    update(dt: number, speed: number, time: number) {
      bits.forEach((bit, i) => {
        bit.z += dt * (speed + 1.4)
        bit.y -= dt * .35
        bit.x += dt * .5 * Math.sin(time * .9 + i)
        if (bit.z > 9) Object.assign(bit, { z: -58 - Math.random() * 6, y: Math.random() * 8 + 1, x: Math.random() * 34 - 17 })
        if (bit.y < .1) bit.y += 8
        dummy.position.set(bit.x, bit.y, bit.z)
        // Nothing flies right into the lens.
        dummy.scale.setScalar(1 - smooth(1.5, 4, bit.z))
        dummy.rotation.set(time * 1.3 + bit.spin, time + bit.spin * 2, bit.spin)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
    },
    dispose() {
      geometry.dispose()
      ;(mesh.material as MeshBasicMaterial).dispose()
      mesh.dispose()
    },
  }
}

/** Streaks of light that only show while the kart is boosting. */
function createStreaks() {
  const count = 36
  const material = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false })
  const geometry = new BoxGeometry(.035, .035, 5)
  const mesh = new InstancedMesh(geometry, material, count)
  mesh.frustumCulled = false
  const dummy = new Object3D()
  const bits = Array.from({ length: count }, (_, i) => ({ angle: i * 2.4, far: 5.5 + (i * 7 % 10) * .55, z: -Math.random() * 60 }))
  return {
    mesh,
    update(dt: number, power: number, speed: number) {
      material.opacity = power * .5
      mesh.visible = power > .02
      if (!mesh.visible) return
      bits.forEach((bit, i) => {
        bit.z += dt * speed * 1.7
        if (bit.z > 8) bit.z -= 66
        dummy.position.set(Math.cos(bit.angle) * bit.far, 2.6 + Math.sin(bit.angle) * bit.far * .62, bit.z)
        if (dummy.position.y < .25) dummy.position.y = .25
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
    },
    dispose() {
      geometry.dispose()
      material.dispose()
      mesh.dispose()
    },
  }
}

/** Rubber that a sliding kart leaves on the road. */
function createSkids() {
  const count = 90
  const geometry = new PlaneGeometry(.24, .62).rotateX(-Math.PI / 2)
  const material = new MeshBasicMaterial({ color: '#241c38', transparent: true, opacity: .42, depthWrite: false })
  const mesh = new InstancedMesh(geometry, material, count)
  mesh.frustumCulled = false
  mesh.count = 0
  const dummy = new Object3D()
  const marks: { at: number; side: number; turn: number }[] = []
  let next = 0
  let last = -1
  return {
    mesh,
    lay(at: number, side: number, turn: number) {
      if (Math.abs(at - last) < .4) return
      last = at
      for (const wheel of [-.8, .8]) marks[next++ % count] = { at, side: side + wheel, turn }
    },
    clear() {
      marks.length = next = 0
    },
    update(along: number) {
      mesh.count = marks.length
      marks.forEach(({ at, side, turn }, i) => {
        const ahead = at - along
        const point = roadPoint(along, ahead, side)
        dummy.position.set(point.x, point.y + .016, point.z)
        dummy.rotation.y = point.turn + turn
        dummy.scale.setScalar(ahead > -12 && ahead < 40 ? 1 : 0)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
    },
    dispose() {
      geometry.dispose()
      material.dispose()
      mesh.dispose()
    },
  }
}

export function createRaceScene(canvas: HTMLCanvasElement, hero: Hero, look: Look, looks: Record<Hero, Look>, rivals: Hero[], trackName: TrackName, hooks: Hooks) {
  const view = createView(canvas, { frame: { width: 9.6, height: 6.3, distance: 8.6 }, stride: 1, update, relieve, lost: hooks.lost })
  const { scene, camera } = view
  camera.near = .12
  camera.far = 420
  camera.updateProjectionMatrix()
  const track = tracks[trackName]()
  const road = createRoad(track.ground)
  const scenery = createScenery(track)
  const gate = createGate(track.tint)
  const arch = createArch(track.tint)
  const effects = createEffects(scene)
  const { motif } = track.drift
  const drift = createDrift(motif === 'leaf' ? plate(leaf(.13), .006, 0) : motif === 'petal' ? plate(petal(.13), .006, 0) : plate(star(.07, 4, .4), .006, 0), track.drift.colors)
  const streaks = createStreaks()
  const skids = createSkids()
  const world = new Group()
  world.add(road.mesh, scenery.root, gate.root, arch.root, skids.mesh)
  scene.add(world, drift.mesh, streaks.mesh)

  const me = createRacer(hero, look)
  const shadow = createShadow(1)
  shadow.mesh.geometry.dispose()
  shadow.mesh.geometry = new PlaneGeometry(2.7, 4.2)
  scene.add(me.puppet.root, shadow.mesh)
  interface Rival { racer: Racer; shadow: ReturnType<typeof createShadow>; lane: number; x: number; ahead: number; spin: number }
  const others: Rival[] = []

  let along = 0
  let speed = 0
  let clock = 0
  let wheel = 0
  let x = laneAt(home)
  let sideways = 0
  let chosen: number | null = null
  let lane = home
  let phase: Phase = 'ready'
  let phaseAge = 0
  let gateAt: number | null = null
  let passed = false
  let enabled = false
  let boost = 0
  let special = false
  let slip = 0
  let shake = 0
  let archAt = 7
  let seat: Seat = 'chase'
  let steps = 0
  let targets = [2.7, 2.1, 1.4]
  let surge = 0
  let opening = .5
  let disposed = false
  let still = false
  let simple = false
  let beat = beats.length
  const eye = new Vector3()
  const aim = new Vector3()
  const from = new Vector3()
  const to = new Vector3()

  // One rival per frame, so the page never stalls while four dolls are being modelled.
  async function enlist() {
    for (const [i, name] of rivals.entries()) {
      await new Promise(done => window.setTimeout(done, 40))
      if (disposed) return
      const racer = createRacer(name, looks[name], .036)
      if (simple) racer.simplify()
      const shade = createShadow(1)
      shade.mesh.geometry.dispose()
      shade.mesh.geometry = new PlaneGeometry(2.7, 4.2)
      scene.add(racer.puppet.root, shade.mesh)
      others.push({ racer, shadow: shade, lane: gridLanes[i], x: laneAt(gridLanes[i]), ahead: [1.7, -1.4, .7][i], spin: i })
      view.draw()
    }
  }
  void enlist()

  /** Everything in its light version, for devices that cannot keep up. */
  function relieve() {
    simple = true
    scenery.simplify()
    for (const racer of [me, ...others.map(other => other.racer)]) racer.simplify()
  }

  function place(group: Group, at: number, side = 0) {
    const ahead = at - along
    const point = roadPoint(along, ahead, side)
    group.position.set(point.x, point.y, point.z)
    group.rotation.y = point.turn
    group.visible = ahead > -9 && ahead < 140
  }

  function pace(): Pace {
    if (slip > 0) return 'slip'
    if (boost > 0) return special ? 'super' : 'boost'
    if (gateAt === null || passed) return 'cruise'
    return chosen === null ? 'wait' : 'gas'
  }

  function moveRivals(dt: number, now: boolean) {
    others.forEach((rival, i) => {
      const racing = phase !== 'ready'
      const goal = !racing ? [1.7, -1.4, .7][i]
        : phase === 'lost' ? 60
          : clamp((targets[i] - steps) * 6 - surge, -12, 40)
      rival.ahead += (goal - rival.ahead) * (now ? 1 : 1 - Math.exp(-(phase === 'lost' ? .5 : 1.15) * dt))
      // Steer around whoever is alongside.
      const taken = (candidate: number) => Math.abs(rival.ahead) < 5.4 && Math.abs(laneAt(candidate) - x) < laneWidth * .8 ||
        Math.abs(rival.ahead) < 7 && candidate === lane ||
        others.some((other, j) => j < i && other.lane === candidate && Math.abs(other.ahead - rival.ahead) < 4.6)
      if (racing && taken(rival.lane)) {
        const free = Array.from({ length: laneCount }, (_, n) => n).filter(n => !taken(n)).sort((a, b) => Math.abs(a - rival.lane) - Math.abs(b - rival.lane))
        if (free.length) rival.lane = free[0]
      }
      const old = rival.x
      rival.x += (laneAt(rival.lane) - rival.x) * (now ? 1 : 1 - Math.exp(-4.2 * dt))
      const slide = dt > 0 ? clamp((rival.x - old) / dt / 7, -1, 1) : 0
      const { racer } = rival
      const { root } = racer.puppet
      const point = roadPoint(along, rival.ahead, rival.x)
      root.position.set(point.x, point.y + .012 * Math.abs(Math.sin(clock * 19 + i * 2)) * Math.min(1, speed / 12), point.z)
      root.rotation.set(0, Math.PI + point.turn - slide * .32, slide * .05)
      root.visible = rival.ahead > -11 && rival.ahead < 58
      rival.shadow.mesh.visible = root.visible
      rival.shadow.follow(point.x, point.y + .02, point.z, 0)
      if (!root.visible) return
      racer.roll(wheel)
      const turn = slide + curveAt(along) * 40
      racer.steer(turn, now ? -1 : dt)
      racer.flame(racing && rival.ahead < goal - 1.2 ? .55 : 0, false, clock)
      const pose = drive(racer.hero, clock + i * 1.7, slide, speed, turn)
      if (!racing) pose.head = [.02, (rival.x < x ? -.35 : .35), 0]
      settle(racer.puppet, pose, now ? -1 : dt, 14)
      racer.puppet.express(phase === 'lost' ? 'smile' : pose.mood ?? (surge > 1.5 ? 'bold' : 'calm'))
    })
  }

  function update(delta: number) {
    const now = delta < 0
    const dt = Math.max(0, delta)
    clock += dt
    phaseAge += dt
    boost = Math.max(0, boost - dt)
    slip = Math.max(0, slip - dt)
    shake = Math.max(0, shake - dt)
    surge += ((boost > 0 ? special ? 7 : 4.5 : 0) - surge) * (1 - Math.exp(-(boost > 0 ? 3 : .8) * dt))
    const won = phase === 'won' || phase === 'completed'
    const over = phase !== 'playing' && phase !== 'ready'
    const start = smooth(1.45, 2, phaseAge)
    if (phase === 'playing' && beat < beats.length && phaseAge >= beats[beat]) hooks.count(beats.length - 1 - beat++)

    let goal = 0
    if (phase === 'playing') goal = speedFor(pace(), (gateAt ?? 1e6) - along - (seat === 'cockpit' ? 8 : 0)) * start
    else if (won) goal = along < archAt ? 40 : 34 * (1 - smooth(archAt, archAt + 34, along))
    speed += (goal - speed) * (now ? 1 : 1 - Math.exp(-(goal > speed ? 2.6 : slip > 0 ? 5 : 3.4) * dt))
    if (now) speed = 0
    along += speed * dt
    wheel += speed * dt / .36
    hooks.speed(speed)

    const nitro = clamp(boost / .5) * (special ? 1 : .8)
    const old = x
    const wanted = laneAt(lane)
    x += (wanted - x) * (now ? 1 : 1 - Math.exp(-(phase === 'playing' ? 6 : 3) * dt))
    const slide = dt > 0 ? clamp((x - old) / dt / 8, -1, 1) : 0
    sideways += (slide - sideways) * (now ? 1 : 1 - Math.exp(-14 * dt))
    const bend = curveAt(along) * Math.min(1, speed / 14)

    if (gateAt !== null) {
      const left = gateAt - along
      if (!passed && enabled && phase === 'playing' && chosen !== null && left < .5 && !now) {
        passed = true
        effects.burst('star', to.set(x, 2.2, seat === 'cockpit' ? -5 : -.6), ['#ffffff', '#ffe9a3'], 10, 2.4)
        hooks.pass(chosen)
      }
      place(gate.root, gateAt)
      gate.root.scale.setScalar(Math.max(.001, 1 - smooth(64, 80, left)))
      gate.root.visible = left > -.4 && phase === 'playing'
      gate.update(clock, chosen)
    } else gate.root.visible = false
    place(arch.root, archAt)
    road.update(along, clock, gateAt !== null && !passed && phase === 'playing' ? gateAt - along : null, chosen)
    scenery.update(along, clock)

    const { root } = me.puppet
    // Behind the kart while racing, in front of it before the start and after the finish.
    const facing = phase === 'ready' ? 1 : over ? smooth(won ? 1.1 : .3, won ? 2.6 : 1.6, phaseAge) : 1 - smooth(0, 1.15, phaseAge)
    const front = now || still ? (phase === 'playing' ? 0 : 1) : facing
    const inside = seat === 'cockpit' && phase === 'playing' && front < .02
    // The view from the seat shakes instead of spinning around.
    const spin = slip > 0 && !inside ? Math.PI * 2 * smooth(0, 1, 1 - slip / 1.25) : 0
    const bump = .014 * Math.abs(Math.sin(clock * 23)) * Math.min(1, speed / 12) + (slip > 0 ? .1 * Math.abs(Math.sin(slip * 13)) : 0)
    root.position.set(x, bump + .05 * nitro, 0)
    root.rotation.set(-.05 * nitro, Math.PI - sideways * .42 - bend * 9 + spin, sideways * .06 + bend * 4)
    shadow.follow(x, .02, 0, bump)
    me.roll(wheel)
    const turn = sideways * 1.2 + bend * 60
    me.steer(turn, now ? -1 : dt)
    me.flame(nitro, special, clock)
    if (nitro > .1 && dt && Math.random() < dt * 22) effects.burst(special ? 'star' : 'flame', to.set(x + (Math.random() - .5) * .6, .55, 1.9), special ? ['#8ff2ff', '#ffb0e4', '#fff3a8'] : ['#ffb347', '#ff7a4d'], 2, 1.2)
    if (slip > .15 && dt) skids.lay(along - .9, x, slip * 5)
    skids.update(along)
    if (speed > 20 && dt && Math.random() < dt * 9) effects.burst('bubble', to.set(x + (Math.random() < .5 ? -.8 : .8), .2, 1.5), ['#ffffff'], 1, .7)
    if (slip > .2 && dt && Math.random() < dt * 16) effects.burst('bubble', to.set(x + Math.random() - .5, .4, .8), ['#ffffff', '#e4dcf2'], 2, 1.4)

    let pose: Pose = drive(hero, clock, sideways + bend * 22, speed, turn)
    if (phase === 'ready') pose = { ...pose, fingersL: 'open', armL: [-.4, -.56, 1.25], foreL: [-.45, 0, .8 + .28 * Math.sin(clock * 5.4)], head: [-.02, .1, .1 * Math.sin(clock * 1.4)] }
    if (won) pose = cheer(pose, clock, now || still ? 1 : phaseAge)
    if (slip > 0) pose = { ...pose, head: [-.2, .2 * Math.sin(clock * 17), .16 * Math.sin(clock * 15)] }
    settle(me.puppet, pose, now ? -1 : dt, slip > 0 ? 30 : 16)
    me.puppet.express(won ? phaseAge % 3.6 < 2.2 ? 'joy' : blinking(clock) ?? 'smile' : phase === 'lost' || phase === 'timeout' ? 'sad' : slip > 0 ? slip > .5 ? 'ouch' : 'dizzy' : boost > 0 ? 'joy' : blinking(clock) ?? 'smile')
    moveRivals(dt, now)

    me.showBody(!inside)
    me.detail(!simple && (inside || front > .3), inside || won || front > 0)
    for (const { racer } of others) racer.detail(!simple && front > .3)
    if (inside) {
      from.set(x + sideways * .08, 1.5, .34)
      // An upright screen would show the empty seat below the wheel.
      to.set(x * .86 + bend * 90, camera.aspect < 1 ? 2.3 : .1, -9)
    } else {
      const wide = camera.aspect < 1 ? 1.12 : 1
      from.set(x * .62, 4.05 * wide, 9 * wide)
      to.set(x * .74 + bend * 60, 1.2, -8)
      if (front > 0) {
        if (phase === 'ready') opening = .5 + .22 * Math.sin(clock * .32)
        const angle = (over ? -.52 : opening) + (1 - front) * 2.6
        const radius = 6.1 + (1 - front) * 2.2
        eye.set(x + Math.sin(angle) * radius, 1.75 + (1 - front) * 2, -Math.cos(angle) * radius)
        aim.set(x + (phase === 'ready' ? .1 : 0), 1.12, 0)
        from.lerp(eye, front)
        to.lerp(aim, front)
      }
    }
    if (shake > 0) from.add(eye.set(Math.sin(clock * 71) * .12 * shake, Math.cos(clock * 83) * .1 * shake, 0))
    camera.position.copy(from)
    camera.up.set(inside || !front ? -bend * 5 - sideways * .03 : 0, 1, 0)
    camera.lookAt(to)
    const zoom = (inside ? .56 : 1) * (1 - .13 * nitro) * (front > .5 ? 1.12 : 1)
    if (Math.abs(zoom - camera.zoom) > .002) {
      camera.zoom += (zoom - camera.zoom) * (now ? 1 : 1 - Math.exp(-7 * dt))
      camera.updateProjectionMatrix()
    }
    if (dt) {
      drift.update(dt, speed, clock)
      streaks.update(dt, nitro, speed)
      effects.update(dt)
      if (won && phaseAge < 5 && Math.random() < dt * 7) effects.burst(['star', 'heart', 'petal'][Math.floor(Math.random() * 3)] as 'star', to.set(x + Math.random() * 5 - 2.5, 3 + Math.random() * 1.4, -Math.random() * 2), ['#ff7d9c', '#ffd76a', '#7de0c8', '#b79cff'], 9, 2.2)
    } else drift.update(0, 0, clock)
  }

  /** Sparks start in front of the driver, never right at the lens. */
  const burstAt = (high: number) => to.set(x, high, seat === 'cockpit' && phase === 'playing' ? -4.5 : .2)

  function ask() {
    chosen = null
    passed = false
    hooks.lane(null)
    gateAt = along + (still ? 9 : phaseAge < 1.5 && phase === 'playing' && !steps ? 64 : gateAhead)
  }

  return {
    setStill(value: boolean) {
      still = value
      if (value) {
        effects.clear()
        boost = slip = shake = surge = 0
        if (gateAt !== null) gateAt = along + 9
      }
      view.setStill(value)
    },
    setSeat(value: Seat) {
      seat = value
      view.draw()
    },
    /** Hangs new meanings on the next gate. */
    question(labels: string[] | null) {
      if (labels) {
        gate.write(labels)
        ask()
      } else {
        gateAt = null
        hooks.lane(null)
      }
      view.draw()
    },
    /** While an answer is being saved the kart keeps driving. */
    enable(value: boolean) {
      if (value && !enabled && passed && gateAt !== null) ask()
      enabled = value
    },
    steer(next: number) {
      if (!enabled || passed || gateAt === null || phase !== 'playing' || chosen !== null && gateAt - along < locked) return
      lane = clamp(next, 0, laneCount - 1)
      chosen = lane
      hooks.lane(lane)
    },
    nudge(by: number) { this.steer(lane + by) },
    result(right: boolean, combo: boolean) {
      if (still) return
      special = combo
      if (right) {
        boost = combo ? 2 : 1.5
        slip = 0
        effects.ring(burstAt(1.1), combo ? '#8ff2ff' : '#ffe08a', combo ? 3.2 : 2.3)
        effects.burst('star', burstAt(1.6), combo ? ['#8ff2ff', '#ffb0e4', '#fff3a8'] : ['#ffe08a', '#fffbee'], combo ? 22 : 12, 3)
      } else {
        slip = 1.25
        boost = 0
        shake = 1
        effects.burst('star', burstAt(2.4), ['#ffd76a', '#ff8fa3'], 9, 2)
      }
    },
    standings(mine: number, theirs: number[]) {
      steps = Math.min(topStep, mine)
      targets = theirs
      if (still) view.draw()
    },
    setPhase(next: Phase) {
      if (next === phase) return
      phase = next
      phaseAge = 0
      if (next === 'playing') {
        along = 0
        speed = 0
        lane = home
        x = laneAt(home)
        boost = slip = shake = surge = 0
        beat = still ? beats.length : 0
        hooks.count(null)
        skids.clear()
        archAt = 7
        arch.show('start')
        effects.clear()
        others.forEach((rival, i) => Object.assign(rival, { lane: gridLanes[i], x: laneAt(gridLanes[i]), ahead: [1.7, -1.4, .7][i] }))
      } else if (next === 'won' || next === 'completed') {
        arch.show('goal')
        archAt = along + (still ? 5 : 44)
        gateAt = null
      } else gateAt = null
      view.draw()
    },
    dispose() {
      disposed = true
      effects.dispose()
      drift.dispose()
      streaks.dispose()
      skids.dispose()
      gate.dispose()
      arch.dispose()
      scenery.dispose()
      road.dispose()
      shadow.dispose()
      me.puppet.dispose()
      for (const { racer, shadow } of others) {
        racer.puppet.dispose()
        shadow.dispose()
      }
      view.dispose()
    },
  }
}
