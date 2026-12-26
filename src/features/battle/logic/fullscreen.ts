import { onMounted, onUnmounted, ref } from 'vue'

const full = ref(false)
let pages = 0

/** The browser can leave on its own, for example with Esc or the back gesture. */
function follow() {
  if (!document.fullscreenElement) full.value = false
}

async function toggle() {
  full.value = !full.value
  try {
    // The whole document goes full screen, so moving between games does not end it.
    if (full.value) await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    else if (document.fullscreenElement) await document.exitFullscreen()
  } catch {
    // iPhones only allow this for videos. The game still fills the page there.
  }
}

/** `full` makes the game cover the page, with the browser bars hidden where the device allows it. */
export function useFullscreen() {
  onMounted(() => {
    if (!pages++) document.addEventListener('fullscreenchange', follow)
  })
  onUnmounted(() => {
    pages--
    // Another game may mount in the same update.
    setTimeout(() => {
      if (pages) return
      document.removeEventListener('fullscreenchange', follow)
      if (full.value) void toggle()
    })
  })
  return { full, toggle }
}
