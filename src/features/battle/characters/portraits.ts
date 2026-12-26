import { PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { Look } from './avatars'
import { designs, type DollName } from './doll/designs'
import { createDoll } from './doll/doll'
import { idle, settle } from './doll/poses'

/** Renders dolls to small images, one at a time, so the picker needs no live 3D views. */
export function createPortraits(width = 200, height = 180) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(width, height, false)
  const camera = new PerspectiveCamera(24, width / height, .1, 20)
  camera.position.set(0, 1.72, 4.6)
  camera.lookAt(0, 1.62, 0)
  const scene = new Scene()
  return {
    draw(name: DollName, look: Look) {
      const doll = createDoll(name, look)
      // Turn first, so the eyes meet whoever is choosing.
      doll.root.rotation.y = .32
      settle(doll, { ...idle(0, designs[name].stance), weapon: [2.6, 0, 0] }, -1, 1)
      doll.root.position.y = -.02
      scene.add(doll.root)
      renderer.render(scene, camera)
      scene.remove(doll.root)
      doll.dispose()
      return renderer.domElement.toDataURL('image/webp', .9)
    },
    dispose() {
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
