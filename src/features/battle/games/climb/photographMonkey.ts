import { hopping, photograph } from '../../poster/photograph'
import type { Outfit } from './outfits'
import { createMonkey, perch } from './monkey'

export const photographMonkey = (won: boolean, outfit: Outfit) => photograph(createMonkey(outfit), won ? hopping() : perch(0), won ? 'joy' : 'smile', -.16)
