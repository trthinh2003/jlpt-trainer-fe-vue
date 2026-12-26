export const outfits = {
  forest: { name: 'Rừng xanh', icon: '🌺' },
  scout: { name: 'Thám hiểm', icon: '🌿' },
  sailor: { name: 'Thủy thủ', icon: '⚓' },
  festival: { name: 'Lễ hội', icon: '🌸' },
} as const

export type Outfit = keyof typeof outfits
export const outfitKey = 'kotoba.saru.outfit.v1'

export function savedOutfit(): Outfit {
  try {
    const value = localStorage.getItem(outfitKey)
    if (value && Object.hasOwn(outfits, value)) return value as Outfit
  } catch { /* Storage may be unavailable. */ }
  return 'forest'
}
