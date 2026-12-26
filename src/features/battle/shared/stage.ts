import { ref, watch } from 'vue'

const key = 'kotoba.stage.v1'
let saved = null
try { saved = localStorage.getItem(key) } catch { /* Private browsing */ }

const flat = ref(saved === '2d')
const broken = ref(typeof window !== 'undefined' && !('WebGL2RenderingContext' in window))
watch(flat, value => {
  try { localStorage.setItem(key, value ? '2d' : '3d') } catch { /* Session only */ }
})

/** `flat` is the player's choice, `broken` means this device cannot draw the 3D stage. */
export function useStage() {
  return { flat, broken }
}
