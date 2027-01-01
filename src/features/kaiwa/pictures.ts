import type { PersonId } from './cast'
import type { PlaceId } from './places'

const files = import.meta.glob<string>('./img/*.webp', { eager: true, query: '?url', import: 'default' })
/** A person, a place with its people, the empty road of a place, or the place from above. */
export const picture = (name: PersonId | PlaceId | `${PlaceId}-road` | `${PlaceId}-map`) => files[`./img/${name}.webp`]
