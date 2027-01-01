import type { Look } from './avatars'
import { designs, type DollName } from './doll/designs'
import { createDoll, type Puppet } from './doll/doll'
import { createShadow } from '@/shared/engine/effects'
import { blinking, cheer, idle, settle, triumph, type Stance } from './doll/poses'
import { createView } from '@/shared/engine/view'

/** The fitting room: one doll that turns slowly and hops when it changes clothes. */
export function createMirrorScene(canvas: HTMLCanvasElement, lost: () => void) {
  let doll: Puppet | undefined
  let stance: Stance = 'calm'
  let boy = false
  let time = 0
  let changed = -10
  const { scene, camera, draw, setStill, dispose } = createView(canvas, {
    frame: { width: 2.2, height: 3.05, distance: 6 },
    transparent: true,
    lost,
    update(dt) {
      if (!doll) return
      time += Math.max(0, dt)
      const since = time - changed
      const happy = dt >= 0 && since < .75
      const pose = happy ? { ...(boy ? triumph : cheer)(since), spin: 0 } : idle(time, stance)
      doll.express(happy ? 'joy' : pose.mood ?? blinking(time) ?? 'calm')
      pose.viewer = 0
      settle(doll, pose, dt, 12)
      doll.root.position.y = pose.lift ?? 0
      doll.root.rotation.y = .12 + .62 * Math.sin(time * .7)
    },
  })
  camera.position.set(0, 1.75, 6)
  camera.lookAt(0, 1.36, 0)
  const shadow = createShadow(1.1)
  shadow.follow(0, 0, 0, 0)
  scene.add(shadow.mesh)

  return {
    dress(name: DollName, look: Look) {
      if (doll) {
        scene.remove(doll.root)
        doll.dispose()
        changed = time
      }
      // Empty hands, so nothing covers the outfit.
      doll = createDoll(name, { ...look, attack: 'palm' })
      stance = designs[name].stance
      boy = !!designs[name].boy
      scene.add(doll.root)
      draw()
    },
    setStill,
    dispose() {
      doll?.dispose()
      shadow.dispose()
      dispose()
    },
  }
}
