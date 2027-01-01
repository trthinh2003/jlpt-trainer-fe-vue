import type { PersonId } from './talks'

const files = import.meta.glob<string>('./img/*.webp', { eager: true, query: '?url', import: 'default' })
export const picture = (name: PersonId | 'street' | 'road') => files[`./img/${name}.webp`]
