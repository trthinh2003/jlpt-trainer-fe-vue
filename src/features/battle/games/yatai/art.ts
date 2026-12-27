import type { DishId } from './dishes'
import type { GuestName } from './guests'

const files = import.meta.glob<string>('./art/*.webp', { eager: true, import: 'default' })
const same: Partial<Record<DishId, string>> = { 'onigiri-big': 'onigiri', 'onigiri-small': 'onigiri' }

export const picture = (id: DishId | GuestName): string | undefined => files[`./art/${same[id as DishId] ?? id}.webp`]
/** The two rice balls share a picture and differ in size. */
export const sizeOf = (id: DishId) => id === 'onigiri-small' ? .62 : id === 'onigiri-big' ? 1.12 : 1
