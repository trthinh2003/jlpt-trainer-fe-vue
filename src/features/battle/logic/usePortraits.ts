import { onScopeDispose, reactive, watch } from 'vue'
import { heroes, type Avatar, type Hero } from './avatars'
import { useStage } from './stage'

const signature = (avatar: Avatar, name: Hero) => {
  const { cut, fabric, pin, print } = avatar.styles[name]
  return [name, cut, fabric, pin, print].join()
}
const cache = new Map<string, string>()

/** Resolves when the main thread has spare time, so the stage and the player's taps go first. */
const idle = () => new Promise<unknown>(resolve => {
  if ('requestIdleCallback' in window) requestIdleCallback(resolve, { timeout: 1200 })
  else setTimeout(resolve, 200)
})

/** 3D thumbnails for the hero picker. Missing ones fall back to the 2D sprite. */
export function usePortraits(avatar: () => Avatar) {
  const { flat, broken } = useStage()
  const images = reactive<Partial<Record<Hero, string>>>({})
  let studio: ReturnType<typeof import('../three/portraits')['createPortraits']> | undefined
  let running = false
  let closed = false

  async function refresh() {
    if (running || closed || flat.value || broken.value) return
    running = true
    try {
      for (;;) {
        const name = heroes.find(hero => !cache.has(signature(avatar(), hero)))
        if (!name) break
        await idle()
        if (closed) return
        studio ??= (await import('../three/portraits')).createPortraits()
        cache.set(signature(avatar(), name), studio.draw(name, avatar().styles[name]))
      }
      // Swap the whole row at once so 2D and 3D portraits never mix.
      for (const name of heroes) images[name] = cache.get(signature(avatar(), name))
    } catch {
      broken.value = true
    } finally {
      running = false
      studio?.dispose()
      studio = undefined
    }
  }

  watch(() => [flat.value, ...heroes.map(name => signature(avatar(), name))].join('|'), refresh, { immediate: true })
  onScopeDispose(() => { closed = true })
  return { images, flat, broken }
}
