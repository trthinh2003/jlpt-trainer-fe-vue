import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

/** Opens a panel that closes when focus or a click lands outside `root`. */
export function useDropdown(root: Readonly<Ref<HTMLElement | null>>, button: Readonly<Ref<HTMLElement | null>>) {
  const open = ref(false)

  function dismiss(event: Event) {
    if (!root.value?.contains(event.target as Node)) open.value = false
  }
  function escape() {
    if (!open.value) return
    open.value = false
    button.value?.focus()
  }
  function cleanup() {
    document.removeEventListener('pointerdown', dismiss)
    document.removeEventListener('focusin', dismiss)
  }
  watch(open, visible => {
    if (!visible) return cleanup()
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
  })
  onBeforeUnmount(cleanup)
  return { open, escape }
}
