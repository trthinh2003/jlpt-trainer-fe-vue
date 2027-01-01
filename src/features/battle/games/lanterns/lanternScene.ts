import { BoxGeometry, Group, Vector3 } from 'three'
import type { Hero, Look } from '@/features/characters/avatars'
import type { Phase } from '../../shared/battle'
import { designs } from '@/features/characters/doll/designs'
import { createDoll } from '@/features/characters/doll/doll'
import { createEffects, createShadow } from '@/shared/engine/effects'
import { blinking, cheer, idle, settle, sit, triumph } from '@/features/characters/doll/poses'
import { ball, fade, petal, plate, releaseTree, Sculpt, star, turned } from '@/shared/engine/sculpt'
import { createInk, inked } from '@/shared/engine/toon'
import { createView } from '@/shared/engine/view'
import { clamp } from '@/shared/engine/math'
import { gradient, scatter } from '@/shared/engine/scenery'

const places = [
  [-2.16, -1.65], [2.16, -1.65], [-2.16, 1.65], [2.16, 1.65],
]
const colors = ['#ff7289', '#54e4da', '#ffb84d', '#ba9dff']

function courtyard() {
  const art = new Sculpt()
  const random = scatter(1241)
  for (let i = -9; i <= 9; i++) {
    art.add(new BoxGeometry(9, .15, .368), i % 2 ? '#9b708a' : '#aa7a90', { at: [0, -.075, i * .38] })
  }
  for (const x of [-4.4, 4.4]) {
    art.add(new BoxGeometry(.12, .1, 7.2), '#ffb667', { at: [x, .03, 0] })
    for (let i = -3; i <= 3; i++) {
      art.add(new BoxGeometry(.16, .64, .16), '#b63256', { at: [x, .32, i] })
      art.add(ball(.12), '#ffde8b', { at: [x, .7, i] })
    }
  }
  // Inlaid blossom and scattered petals on the deck.
  for (let i = 0; i < 8; i++) {
    const angle = Math.PI * i / 4
    art.add(plate(petal(1.25), .006, 0).rotateZ(angle), '#c18ba1', { at: [0, .009, 0], turn: [-Math.PI / 2, 0, 0] })
  }
  for (let i = 0; i < 68; i++) {
    const x = random() * 8.4 - 4.2
    const z = random() * 6.8 - 3.4
    if (Math.hypot(x, z) < 1.35) continue
    art.add(plate(petal(.07 + random() * .11), .005, 0).rotateZ(random() * 6.28), i % 2 ? '#ffd2da' : '#eea3be',
      { at: [x, .013, z], turn: [-Math.PI / 2, 0, 0] })
  }
  // Torii, a line of paper lights and stars reflected in the water.
  for (const x of [-1.36, 1.36]) {
    art.add(new BoxGeometry(.28, 2.6, .28), '#ed5362', { at: [x, 1.3, -3.3] })
  }
  for (const [y, w, color] of [[2, 3.6, '#ff8e66'], [2.53, 4.3, '#e64861'], [2.7, 4.56, '#413265']] as const) {
    art.add(new BoxGeometry(w, .18, .38), color, { at: [0, y, -3.3] })
  }
  for (let i = -8; i <= 8; i++) {
    const x = i * .54
    art.add(ball(.15, .2, .15, 2.6, 10), i % 2 ? '#ffe396' : '#ff7883', { at: [x, 1.27 + x * x * .04, -3.45] })
  }
  for (let i = 0; i < 105; i++) {
    const x = random() * 19 - 9.5
    const z = random() * 11 - 6
    if (Math.abs(x) < 4.5 && Math.abs(z) < 3.6) continue
    art.add(plate(star(.025 + .06 * random(), 4), .01, 0), i % 2 ? '#ffdba1' : '#b4eaff', { at: [x, 0, z], turn: [-.7, 0, 0] })
  }
  return art
}

function paperLight(color: string) {
  const art = new Sculpt()
  art.add(ball(.35, .41, .35, 2.6), fade('#fff5b7', color, .26, -.26))
  for (const y of [-.39, .39]) {
    art.add(turned([[0, .06], [.22, .045], [.22, -.04], [0, -.04]]), '#492e53', { at: [0, y, 0] })
  }
  art.add(plate(star(.146), .022), '#ffffe4', { at: [0, .15, .33], turn: [-.45, 0, 0] })
  art.add(ball(.05, .13, .05), '#ffce63', { at: [0, -.54, 0] })
  return art
}

/** The scene reports only an index. The session owns the question and scoring. */
export function createLanternScene(canvas: HTMLCanvasElement, hero: Hero, look: Look,
  collect: (index: number) => void, lost: () => void) {
  const view = createView(canvas, { frame: { width: 7.65, height: 6.6, distance: 11 }, update, lost })
  const { scene, camera } = view
  camera.position.set(0, 7.6, 8.2)
  camera.lookAt(0, .45, 0)
  camera.updateMatrixWorld()
  const sky = gradient([[0, '#302757'], [.5, '#50529a'], [1, '#318ca1']])
  scene.background = sky
  const ink = createInk(.009)
  const lampInk = createInk(.009)
  lampInk.body.uniforms.flash.value.set('#fff6a8')
  const set = new Group()
  set.add(inked(courtyard().build()!, ink))
  const lights = places.map(([x, z], i) => {
    const lamp = inked(paperLight(colors[i]).build()!, lampInk)
    lamp.position.set(x, .88, z)
    set.add(lamp)
    return lamp
  })
  const doll = createDoll(hero, { ...look, attack: 'palm' })
  const shadow = createShadow(1.55)
  const effects = createEffects(scene)
  scene.add(set, doll.root, shadow.mesh)
  const position = doll.root.position
  const keys = new Set<string>()
  let goal = -1
  let clock = 0
  let aspect = 0
  let reaction = 0
  let happy = false
  let active = false
  let phase: Phase = 'ready'
  let endingAge = 0

  function stop() {
    keys.clear()
    goal = -1
  }

  function reset() {
    stop()
    position.set(0, 0, 0)
    doll.root.rotation.y = 0
  }

  function lightUp(index: number) {
    const lamp = lights[index]
    if (!lamp) return
    const at = lamp.position.clone().setY(1.25)
    effects.flash(at, '#ffe094', 1.85)
    effects.burst('star', at, ['#ffe094', '#fffbee', colors[index]], 16, 2.1)
  }

  function update(dt: number) {
    // Project the signs onto the HTML layer only when the camera framing changes.
    if (camera.aspect !== aspect) {
      aspect = camera.aspect
      places.forEach(([x, z], i) => {
        const at = new Vector3(x, .18, z).project(camera)
        canvas.parentElement!.style.setProperty('--x' + i, (1 + at.x) * 50 + '%')
        canvas.parentElement!.style.setProperty('--y' + i, (1 - at.y) * 50 + '%')
      })
    }
    const elapsed = Math.max(0, dt)
    clock += elapsed
    reaction = Math.max(0, reaction - elapsed)
    const axis = (a: string, b: string) => Number(keys.has(a) || keys.has(b))
    let dx = axis('ArrowRight', 'd') - axis('ArrowLeft', 'a')
    let dz = axis('ArrowDown', 's') - axis('ArrowUp', 'w')
    if (goal >= 0) {
      dx = places[goal][0] - position.x
      dz = places[goal][1] - position.z
    }
    const length = Math.hypot(dx, dz)
    const running = active && length > 0
    const won = phase === 'won'
    const sad = phase === 'lost' || phase === 'timeout'
    const age = dt < 0 ? 1.2 : endingAge
    const pose = won ? (designs[hero].boy ? triumph(age) : cheer(age))
      : sad ? sit(age) : idle(clock, designs[hero].stance)
    // Keep the face tilted toward the overhead camera, including in the final pose.
    pose.head = [-.47, 0, won || sad ? pose.head?.[2] ?? 0 : .075 * Math.sin(clock * 2)]
    if (won || sad) {
      doll.root.rotation.y = pose.spin ?? 0
      if (won && elapsed > 0) {
        const next = Math.floor(endingAge / .35)
        if (next < lights.length && Math.floor((endingAge + elapsed) / .35) !== next) lightUp(next)
      }
      endingAge += elapsed
    } else if (!active) {
      // Turn back to the player without leaving the selected lamp during a slow request.
      doll.root.rotation.y *= Math.exp(-10 * elapsed)
    }
    if (running) {
      const step = Math.min(length, elapsed * (goal >= 0 ? 6.5 : 4.6))
      position.x = clamp(position.x + dx / length * step, -2.55, 2.55)
      position.z = clamp(position.z + dz / length * step, -1.85, 1.85)
      doll.root.rotation.y = Math.atan2(dx, dz)
      const swing = Math.sin(clock * 17)
      pose.legL = [swing * .65, 0, 0]
      pose.legR = [-swing * .65, 0, 0]
      pose.shinL = [Math.max(0, swing) * .86, 0, 0]
      pose.shinR = [Math.max(0, -swing) * .86, 0, 0]
      pose.armL = [-swing * .65, 0, .35]
      pose.handL = undefined
      pose.fingersL = 'relax'
      pose.armR = [swing * .65, 0, -.35]
      pose.lift = Math.abs(swing) * .12
      const hit = places.findIndex(([x, z], i) => (goal < 0 || i === goal) && Math.hypot(position.x - x, position.z - z) < .62)
      if (hit >= 0) {
        active = false
        stop()
        collect(hit)
      }
    }
    position.y = pose.lift ?? 0
    settle(doll, pose, dt, 18)
    const mood = reaction > 0 ? happy ? 'wink' : 'ouch' : blinking(clock) ?? pose.mood ?? 'calm'
    doll.express(won ? 'joy' : sad ? 'sad' : mood)
    shadow.follow(position.x, .015, position.z, position.y)
    lampInk.body.uniforms.flashAmount.value = won ? .44 + .15 * Math.sin(age * 5) : 0
    lights.forEach((lamp, i) => {
      lamp.position.y = (won ? 1.28 : .91) + .065 * Math.sin(clock * 2.5 + i)
      lamp.rotation.z = .09 * Math.cos(clock * 2 + i)
      lamp.scale.setScalar(won || i === goal ? 1.24 : 1)
    })
    if (elapsed) effects.update(elapsed)
  }

  return {
    stop,
    reset,
    setStill(value: boolean) {
      stop()
      if (value) {
        effects.clear()
        reaction = 0
      }
      view.setStill(value)
    },
    enable(value: boolean) {
      // Wait by the lamp, but leave its pickup radius when a resync reopens the same question.
      if (!value) stop()
      else if (!active) reset()
      active = value
    },
    feedback(index: number, right: boolean) {
      if (right) lightUp(index)
      happy = right
      reaction = .62
    },
    setPhase(next: Phase) {
      if (phase === next) return
      phase = next
      endingAge = 0
      reaction = 0
      if (next === 'playing') effects.clear()
      reset()
      view.draw()
    },
    go(index: number) {
      if (!active) return
      keys.clear()
      goal = index
    },
    key(key: string, down: boolean) {
      if (!down) keys.delete(key)
      else if (active) {
        goal = -1
        keys.add(key)
      }
    },
    dispose() {
      effects.dispose()
      releaseTree(set)
      ink.body.dispose()
      ink.outline?.dispose()
      lampInk.body.dispose()
      lampInk.outline?.dispose()
      sky.dispose()
      shadow.dispose()
      doll.dispose()
      view.dispose()
    },
  }
}
