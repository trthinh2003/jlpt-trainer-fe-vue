import { ref, watch, type Ref } from 'vue'

// Up to 20, the most cards that can be added to the deck at once.
export const pageSizes = [5, 10, 15, 20]
const key = 'jlpt.pageSize'

function savedSize(): number {
  try {
    const size = Number(localStorage.getItem(key))
    if (pageSizes.includes(size)) return size
  } catch { /* Private browsing */ }
  return 10
}

export const pageSize = ref(savedSize())

watch(pageSize, (size) => {
  try { localStorage.setItem(key, String(size)) } catch { /* Session only. */ }
})

/** Stays on the page that holds the first item shown before the change. */
export function keepPlace(page: Ref<number>): void {
  watch(pageSize, (size, previous) => { page.value = Math.floor((page.value - 1) * previous / size) + 1 })
}
