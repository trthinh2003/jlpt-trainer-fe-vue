import { onMounted, onUnmounted, ref } from 'vue'

const full = ref(false)
let pages = 0

const touch = () => window.matchMedia('(pointer: coarse)').matches
let locked = false

function releaseOrientation() {
  if (locked) screen.orientation?.unlock?.()
  locked = false
}

function follow() {
  if (!document.fullscreenElement) {
    full.value = false
    releaseOrientation()
  }
}

async function toggle() {
  full.value = !full.value
  try {
    if (!full.value) {
      releaseOrientation()
      if (document.fullscreenElement) await document.exitFullscreen()
      return
    }
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    if (!full.value || !pages) {
      if (document.fullscreenElement) await document.exitFullscreen()
      return
    }
    const orientation = screen.orientation as ScreenOrientation & { lock?: (orientation: 'landscape') => Promise<void> }
    if (touch() && orientation?.lock) {
      await orientation.lock('landscape')
      locked = true
      if (!full.value || !pages) releaseOrientation()
    }
  } catch {
    return
  }
}

export function enterOnTouch() {
  if (touch() && !full.value) void toggle()
}

export function useFullscreen() {
  onMounted(() => {
    if (!pages++) document.addEventListener('fullscreenchange', follow)
  })
  onUnmounted(() => {
    pages--
    setTimeout(() => {
      if (pages) return
      document.removeEventListener('fullscreenchange', follow)
      if (full.value) void toggle()
    })
  })
  return { full, toggle }
}
