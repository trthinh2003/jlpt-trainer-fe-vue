import { Group, Vector3 } from 'three'
import { fabrics, presets, type Attack, type Hero, type Look } from '@/features/characters/avatars'
import type { Phase } from '../../shared/battle'
import type { Strike } from './strikes'
import { designs, type DollName } from '@/features/characters/doll/designs'
import { createDoll, type Puppet } from '@/features/characters/doll/doll'
import { createEffects, createShadow, type Motif } from '@/shared/engine/effects'
import type { Mood } from '@/features/characters/doll/face'
import { attack, blinking, bow, cheer, hurt, idle, settle, sit, triumph, type Pose } from '@/features/characters/doll/poses'
import type { P3 } from '@/shared/engine/sculpt'
import { createShrine } from './shrine'
import { createView } from '@/shared/engine/view'
import { clamp, smooth } from '@/shared/engine/math'

type Style = Look & { jump: number; tilt: number; color: string }
type Ending = 'won' | 'lost' | 'draw' | null

interface Fighter {
  name: DollName
  side: -1 | 1
  stand: Group
  puppet: Puppet
  shadow: ReturnType<typeof createShadow>
}
interface Action { hit: Strike; kind: Attack | 'magic'; age: number; length: number; launched: boolean; landed: boolean }

const enemyLook: Style = { ...presets.Sora, fabric: 'plum', attack: 'classic', jump: 8, tilt: 6, color: '#b48bff' }
const home = 1.36
const contact = .36
const zero = new Vector3()
/** The left fighter's weapon is on the camera side, so its face has to roll outward. */
const nearGrip: P3 = [.35, .55, 2.14]

/** 3D version of the stage. It shows results that the rules have already decided. */
export function createBattleScene(canvas: HTMLCanvasElement, hero: Hero, look: Style, lost: () => void) {
  let style = look
  let clock = 0
  let action: Action | null = null
  let ending: Ending = null
  let endingAge = 0
  let zoom = 0
  let shake = 0
  let combo = 0

  const view = createView(canvas, { frame: { width: 5.28, height: 3.18, distance: 7.4 }, update, lost })
  const shrine = createShrine(view.scene)
  const effects = createEffects(view.scene)
  const fighters = [makeFighter(hero, look, -1), makeFighter('Yuki', enemyLook, 1)] as const

  function makeFighter(name: DollName, outfit: Look, side: -1 | 1): Fighter {
    const stand = new Group()
    const puppet = createDoll(name, outfit)
    puppet.root.rotation.y = side * -.82
    stand.add(puppet.root)
    const shadow = createShadow(1.15)
    view.scene.add(stand, shadow.mesh)
    return { name, side, stand, puppet, shadow }
  }

  function dress(name: Hero, outfit: Style) {
    style = outfit
    const fighter = fighters[0]
    fighter.stand.remove(fighter.puppet.root)
    fighter.puppet.dispose()
    fighter.puppet = createDoll(name, outfit)
    fighter.puppet.root.rotation.y = .82
    fighter.stand.add(fighter.puppet.root)
    fighter.name = name
    view.draw()
  }

  const colorsOf = (actor: number) => actor ? ['#a274ff', '#ffc6f2', '#ffe27a'] : [style.color, fabrics[style.fabric][2], '#fff3b8']
  const motifOf = (kind: Action['kind'], actor: number): Motif =>
    kind === 'bubble' ? 'bubble' : kind === 'sound' ? 'note' : designs[fighters[actor].name].motif

  function land(current: Action) {
    current.landed = true
    const { actor, special } = current.hit
    const target = fighters[1 - actor]
    const at = new Vector3(target.side * home - target.side * .2, 1.15, .45)
    const colors = colorsOf(actor)
    const motif = motifOf(current.kind, actor)
    effects.flash(at, '#fff4d8', special ? 2.7 : 1.7)
    effects.ring(at, colors[0], special ? 1.35 : .85)
    effects.burst(motif, at, colors, special ? 34 : 16, special ? 3.6 : 2.5)
    if (special) {
      effects.ring(at, '#ffffff', 1.9)
      effects.burst('petal', at, ['#ff9cc4', '#ffd3e3', '#ffffff'], 26, 4.2)
    }
    if (current.kind === 'classic') effects.slash(at, colors[0], actor ? -1 : 1, special ? .5 : -.25)
    // Damage follows the battle rules: 10 for a hit, 20 for a combo or a mistake.
    effects.number(new Vector3(at.x, 1.95, .5), special || actor ? '−20' : '−10', special ? '#ff5d7c' : actor ? '#a06bff' : '#ff9a2e', special)
    shake = special ? .11 : .05
  }

  function strike(hit: Strike) {
    if (action && !action.landed) land(action)
    const own = style.attack === 'classic' && designs[fighters[0].name].ranged ? 'magic' : style.attack
    action = { hit, kind: hit.actor ? 'magic' : own, age: 0, length: hit.fast ? .46 : .74, launched: false, landed: false }
  }

  function finish(phase: Phase) {
    const next: Ending = phase === 'won' || phase === 'lost' ? phase : phase === 'timeout' || phase === 'completed' ? 'draw' : null
    if (next === ending) return
    ending = next
    endingAge = 0
    if (!ending) for (const { puppet } of fighters) puppet.root.rotation.z = 0
    view.draw()
  }

  function poseOf(index: 0 | 1): { pose: Pose; mood: Mood; travel: number; speed: number } {
    const fighter = fighters[index]
    if (action) {
      const p = action.age / action.length
      if (action.hit.actor === index) {
        const kind = action.kind === 'magic' ? 'staff' : action.kind
        const pose = attack(kind, p, index ? enemyLook.tilt : style.tilt, designs[fighter.name].stance)
        pose.eyes = [-fighter.side * .032, .006 * (1 - smooth(.1, contact, p))]
        pose.lift = (pose.lift ?? 0) * (1 + (index ? 0 : style.jump / 12))
        const dash = action.kind === 'classic' ? 1.55 * smooth(.1, .33, p) * (1 - smooth(.55, .96, p)) : 0
        const mood = p < contact ? 'bold' : action.hit.special ? 'wink' : 'smile'
        return { pose, mood, travel: dash, speed: 26 }
      }
      if (action.landed) {
        const q = clamp((p - contact) / (1 - contact))
        return { pose: hurt(action.kind, q), mood: q < .55 ? 'ouch' : 'sad', travel: 0, speed: 22 }
      }
    } else if (ending) {
      const wins = ending === (index ? 'lost' : 'won')
      if (ending === 'draw') return { pose: bow(endingAge), mood: 'joy', travel: 0, speed: 8 }
      return wins ? { pose: designs[fighter.name].boy ? triumph(endingAge) : cheer(endingAge), mood: 'joy', travel: 0, speed: 16 } : { pose: sit(endingAge), mood: 'dizzy', travel: 0, speed: 9 }
    }
    const time = clock + index * 3.1
    const pose = idle(time, designs[fighter.name].stance, [-fighter.side * .024, .002 * Math.sin(time * 2)])
    if (!index) pose.weapon = nearGrip
    // A wind-up catches the defender's attention even in the middle of a glance.
    if (action) pose.eyes = [-fighter.side * .034, .005]
    if (combo >= 3 && !index) pose.squash = (pose.squash ?? 0) + .022 * Math.sin(clock * 7)
    const feeling: Mood | false = index ? combo >= 6 && 'sad' : combo >= 3 && (combo < 6 ? 'smile' : 'bold')
    return { pose, mood: (!feeling && pose.mood) || (blinking(time) ?? (feeling || 'calm')), travel: 0, speed: 11 }
  }

  function update(step: number) {
    const time = Math.max(0, step)
    clock += time
    if (action) {
      const { hit, kind } = action
      if (step < 0) {
        // Still frame: show the moment of contact, then the result.
        action = null
      } else {
        action.age += step
        const p = action.age / action.length
        const flight = kind === 'magic' || kind !== 'classic'
        if (flight && !action.launched && p > .16) {
          action.launched = true
          const actor = fighters[hit.actor]
          const from = new Vector3(actor.side * (home - .5), 1.05, .4)
          const to = new Vector3(-actor.side * (home - .15), 1.1, .45)
          effects.launch(kind, from, to, colorsOf(hit.actor), (contact - .16) * action.length, motifOf(kind, hit.actor), hit.special)
        }
        if (!action.landed && p >= contact) land(action)
        if (p >= 1) action = null
      }
    }
    if (ending && !action) {
      const before = endingAge
      endingAge = step < 0 ? 3 : endingAge + time
      if (ending === 'won' && Math.floor(before / .5) !== Math.floor(endingAge / .5) && endingAge < 4)
        effects.burst(designs[fighters[0].name].motif, new Vector3(-home + Math.sin(endingAge * 9) * .7, 2.3, .3), colorsOf(0), 14, 2.2)
    }

    // Little sparkles keep rising while the streak lasts, faster from six on.
    const beat = combo < 6 ? .8 : .45
    if (combo >= 3 && !ending && time && Math.floor(clock / beat) !== Math.floor((clock - time) / beat))
      effects.burst(designs[fighters[0].name].motif, new Vector3(-home + Math.sin(clock * 5) * .85, .65, 1), colorsOf(0), combo < 6 ? 4 : 7, 1.5)

    for (const index of [0, 1] as const) {
      const fighter = fighters[index]
      const { pose, mood, travel, speed } = poseOf(index)
      const { stand, puppet, side } = fighter
      puppet.express(mood)
      pose.viewer = Math.atan2(view.camera.position.x - stand.position.x, view.camera.position.z - stand.position.z)
      settle(puppet, pose, step, speed)
      const k = step < 0 ? 1 : 1 - Math.exp(-speed * 1.3 * step)
      const x = side * home - side * travel - side * (pose.forward ?? 0)
      stand.position.x += (x - stand.position.x) * k
      stand.position.y += ((pose.lift ?? 0) - stand.position.y) * k
      stand.position.z = .35
      stand.rotation.z += (side * (pose.lean ?? 0) - stand.rotation.z) * k
      puppet.root.rotation.y = side * -.82 + side * -(pose.spin ?? 0)
      const struck = action?.landed && action.hit.actor !== index
      puppet.ink.body.uniforms.flashAmount.value = struck ? .55 * (1 - smooth(contact, contact + .16, action!.age / action!.length)) : 0
      fighter.shadow.follow(stand.position.x, .05, stand.position.z, Math.max(0, stand.position.y))
    }

    shrine.update(clock)
    if (time) effects.update(time)
    const focus = action?.hit.special && action.landed ? 1 : 0
    zoom += (focus - zoom) * (1 - Math.exp(-9 * time))
    shake *= Math.exp(-9 * time)
    const { camera } = view
    camera.position.set(
      Math.sin(clock * .35) * .1 + zoom * .55 + Math.sin(clock * 91) * shake, 1.62 + Math.sin(clock * 77) * shake, 7.75 - zoom * 1.3)
    camera.lookAt(zero.set(zoom * .5, 1.3 - zoom * .06, 0))
  }

  view.setStill(false)
  return {
    strike, finish, dress,
    tune(outfit: Style) { style = outfit },
    streak(count: number) { combo = count },
    setStill: view.setStill,
    dispose() {
      effects.dispose()
      shrine.dispose()
      for (const { puppet, shadow } of fighters) {
        puppet.dispose()
        shadow.dispose()
      }
      view.dispose()
    },
  }
}
