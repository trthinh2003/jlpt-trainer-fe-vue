import { PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { Hero, Look } from '@/features/characters/avatars'
import { designs } from '@/features/characters/doll/designs'
import { createDoll, type Puppet } from '@/features/characters/doll/doll'
import type { Mood } from '@/features/characters/doll/face'
import { cheer, idle, settle, triumph, type Pose } from '@/features/characters/doll/poses'

/** One full-body picture on a clear background. Disposes the puppet. */
export function photograph(puppet: Puppet, pose: Pose, mood: Mood, turn = 0): HTMLCanvasElement {
  const picture = document.createElement('canvas')
  picture.width = 1350
  picture.height = 1200
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  try {
    renderer.setSize(picture.width, picture.height, false)
    const camera = new PerspectiveCamera(20, picture.width / picture.height, .1, 30)
    camera.position.set(0, 1.75, 9.4)
    camera.lookAt(0, 1.42, 0)
    const scene = new Scene()
    scene.add(puppet.root)
    puppet.root.rotation.y = turn
    settle(puppet, { ...pose, spin: 0 }, -1, 1)
    puppet.express(mood)
    renderer.render(scene, camera)
    picture.getContext('2d')!.drawImage(renderer.domElement, 0, 0)
  } finally {
    puppet.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return picture
}

/** The top of the first hop, both arms up. */
export const hopping = () => cheer(Math.PI / 10)

export function photographHero(name: Hero, look: Look, won: boolean): HTMLCanvasElement {
  const { stance, boy } = designs[name]
  const pose = !won ? idle(0, stance) : boy ? triumph(1.05) : hopping()
  return photograph(createDoll(name, look), pose, won ? 'joy' : 'smile', boy ? .2 : -.16)
}
