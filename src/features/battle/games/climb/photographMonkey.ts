import { hopping, photograph } from '../../poster/photograph'
import { createMonkey, perch } from './monkey'

export const photographMonkey = (won: boolean) => photograph(createMonkey(), won ? hopping() : perch(0), won ? 'joy' : 'smile', -.16)
