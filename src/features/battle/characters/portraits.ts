import { PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { Hero, Look } from './avatars'
import { designs } from './doll/designs'
import { createDoll } from './doll/doll'
import type { Mood } from './doll/face'
import { idle, settle } from './doll/poses'

export interface Portrait { rest: string; happy: string }

interface Shot { turn: number; tilt: number; happy: Mood }

const shots: Record<Hero, Shot> = {
  Noa: { turn: -.3, tilt: .08, happy: 'smile' },
  Lyra: { turn: .26, tilt: -.1, happy: 'wink' },
  Sora: { turn: .34, tilt: .1, happy: 'smile' },
  Momo: { turn: -.26, tilt: -.12, happy: 'joy' },
  Kohaku: { turn: .36, tilt: -.06, happy: 'wink' },
  Hina: { turn: -.24, tilt: .06, happy: 'joy' },
  Mikan: { turn: .22, tilt: .14, happy: 'joy' },
  Mochi: { turn: -.14, tilt: -.08, happy: 'joy' },
  Ryu: { turn: .32, tilt: -.05, happy: 'joy' },
  Kuro: { turn: -.36, tilt: .04, happy: 'smile' },
  Hayate: { turn: .24, tilt: .07, happy: 'joy' },
  Shion: { turn: -.34, tilt: -.05, happy: 'wink' },
}

export function createPortraits(width = 352, height = 372) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(width, height, false)
  const camera = new PerspectiveCamera(17.4, width / height, .1, 20)
  const scene = new Scene()
  return {
    async draw(name: Hero, look: Look): Promise<Portrait> {
      const { turn, tilt, happy } = shots[name]
      const boy = !!designs[name].boy
      const doll = createDoll(name, { ...look, attack: 'palm' })
      doll.root.rotation.y = turn
      const pose = idle(0, designs[name].stance)
      const [nod = 0] = pose.head ?? []
      settle(doll, { ...pose, head: [nod * .4, 0, tilt] }, -1, 1)
      if (doll.ink.outline) doll.ink.outline.uniforms.thickness.value *= .7
      camera.position.set(0, boy ? 1.8 : 1.68, 5.2)
      camera.lookAt(0, boy ? 1.7 : 1.58, 0)
      scene.add(doll.root)
      const shoot = (mood: Mood) => {
        doll.express(mood)
        renderer.render(scene, camera)
        // The picture is copied right away and compressed off the main thread.
        return new Promise<Blob>((done, fail) => renderer.domElement.toBlob(
          blob => blob ? done(blob) : fail(new Error('No portrait')), 'image/webp', .92))
      }
      const pictures = Promise.all([shoot(pose.mood ?? 'calm'), shoot(happy)])
      scene.remove(doll.root)
      doll.dispose()
      const [rest, smiling] = await pictures
      return { rest: URL.createObjectURL(rest), happy: URL.createObjectURL(smiling) }
    },
    dispose() {
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
