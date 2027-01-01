import type { PersonId } from './cast'
import type { PlaceId } from './places'

const files = import.meta.glob<string>('./img/*.webp', { eager: true, query: '?url', import: 'default' })
/** A person, a place with its people, or the empty road of a place. */
export const picture = (name: PersonId | PlaceId | `${PlaceId}-road`) => files[`./img/${name}.webp`]
