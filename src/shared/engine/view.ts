import { PerspectiveCamera, Scene, WebGLRenderer } from 'three'

export interface View {
  scene: Scene
  camera: PerspectiveCamera
  /** In CSS pixels. Asking the canvas instead makes the browser lay out the page in the middle of a frame. */
  size: { width: number; height: number }
  /** Draws a single frame. Used when motion is reduced. */
  draw: () => void
  /** Compiles the shaders in the background, so the first frame does not freeze the page. */
  prepare: () => Promise<unknown>
  setStill: (still: boolean) => void
  dispose: () => void
}

interface Options {
  /** Width and height, in world units, that must stay visible at `distance`. */
  frame: { width: number; height: number; distance: number }
  /** `dt` is negative for a still frame, so poses jump to their target. */
  update: (dt: number) => void
  /** Lets the page show through behind the model. */
  transparent?: boolean
  /** Seconds one frame may cover. A game that moves on its own needs more, or it turns into slow motion on slow devices. */
  stride?: number
  /** Called once when the device still crawls at the lowest resolution. */
  relieve?: () => void
  lost: () => void
}

/** Owns one WebGL context: sizing, pausing off screen and lowering resolution on slow devices. */
export function createView(canvas: HTMLCanvasElement, { frame, update, transparent = false, stride = .05, relieve, lost }: Options): View {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: transparent })
  // Reading shader logs blocks the first frame.
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  const scene = new Scene()
  const camera = new PerspectiveCamera(24, 2, .5, 60)
  const size = { width: 1, height: 1 }
  let ratio = Math.min(window.devicePixelRatio || 1, 2)
  let still = false
  let onScreen = true
  let handle = 0
  let previous = 0
  let slow = 0
  let crawling = 0

  function render(dt: number) {
    update(dt)
    renderer.render(scene, camera)
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas.parentElement!
    if (!clientWidth || !clientHeight) return
    size.width = clientWidth
    size.height = clientHeight
    renderer.setPixelRatio(ratio)
    renderer.setSize(clientWidth, clientHeight, false)
    camera.aspect = clientWidth / clientHeight
    const height = Math.max(frame.height, frame.width / camera.aspect)
    camera.fov = 2 * Math.atan(height / 2 / frame.distance) * 180 / Math.PI
    camera.updateProjectionMatrix()
    if (!handle) render(-1)
  }

  function tick(now: number) {
    handle = requestAnimationFrame(tick)
    const elapsed = (now - previous) / 1000
    previous = now
    if (elapsed > 0) {
      // One long pause, such as compiling shaders, does not make a slow device.
      const spent = Math.min(.2, elapsed)
      slow = Math.max(0, slow + spent * (elapsed > 1 / 38 ? 1 : -1.5))
      crawling = Math.max(0, crawling + (elapsed > 1 / 18 ? Math.min(.5, elapsed) : -1.5 * elapsed))
      if (slow > 1.2 && ratio > 1) {
        ratio = Math.max(1, ratio - .5)
        slow = crawling = 0
        resize()
      } else if (crawling > 2 && relieve) {
        ratio = .6
        relieve()
        relieve = undefined
        resize()
      }
    }
    let left = Math.min(stride, Math.max(0, elapsed))
    for (; left > .1; left -= .1) update(.1)
    render(left)
  }

  function schedule() {
    const run = !still && onScreen && !document.hidden
    if (run && !handle) {
      previous = performance.now()
      handle = requestAnimationFrame(tick)
    } else if (!run && handle) {
      cancelAnimationFrame(handle)
      handle = 0
    }
  }

  function contextLost(event: Event) {
    event.preventDefault()
    lost()
  }

  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas.parentElement!)
  // While the phone turns, several changes can arrive at once. Only the last one counts.
  const visibility = new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)!.isIntersecting
    schedule()
  })
  visibility.observe(canvas)
  document.addEventListener('visibilitychange', schedule)
  canvas.addEventListener('webglcontextlost', contextLost)
  schedule()

  return {
    scene, camera, size,
    draw: () => { if (!handle) render(-1) },
    prepare: () => renderer.compileAsync(scene, camera),
    setStill(value) {
      still = value
      schedule()
      if (still) render(-1)
    },
    dispose() {
      still = true
      schedule()
      sizes.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      canvas.removeEventListener('webglcontextlost', contextLost)
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

export function supportsWebgl() {
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!context
  } catch {
    return false
  }
}
