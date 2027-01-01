import type { Word } from '@/features/path/content/kit'
import type { Pair } from '@/features/path/outline'
import type { Ruby } from '@/shared/ruby'
import type { PersonId } from '../cast'

export type Manner = 'rest' | 'serve' | 'talk' | 'guide' | 'agree' | 'puzzled' | 'hello' | 'grill' | 'stir' | 'fan' | 'watch' | 'phone' | 'check' | 'luggage' | 'tray' | 'photo' | 'search' | 'sweep' | 'fold'
export const talkLevels = [5, 4] as const
export type TalkLevel = typeof talkLevels[number]

interface Line { ja: Ruby; meaning: Pair }
/** 2 sounds natural, 1 is understood but off, 0 says something else. */
export type Fit = 0 | 1 | 2
export interface Choice extends Line { fit: Fit; why: Pair }
export interface Turn { say?: Line; manner?: Manner; ask: Pair; choices: Choice[] }
export interface Talk {
  /** Accounts keep results under this name, so it never changes. */
  id: string
  who: PersonId
  level: TalkLevel
  task: Pair
  turns: Turn[]
  end: Line
  /** Phrases worth remembering. */
  keep: [Ruby, Pair][]
  /** From the talk, as the catalog writes them. */
  cards: { words: Word[]; points: [pattern: string, level: TalkLevel][] }
  /** Something to do in the street with what was heard. */
  errand?: { task: Pair; action: Pair; done: Pair }
}
