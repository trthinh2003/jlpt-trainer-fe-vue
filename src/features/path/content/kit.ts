import type { Pair } from '../outline'

/** Text, kana, meaning, and the polite form of a verb. */
export type Word = [text: string, reading: string, vi: string, en: string, polite?: string]
export type KanjiNote = [character: string, hanViet: string, readings: string, vi: string, en: string, sample: string, sampleReading: string]
/** The kana is empty when the sentence has no kanji. */
export type Example = [ja: string, kana: string, vi: string, en: string]

export interface Point {
  /** Names and table cells that are not Japanese hold both languages: "tiếng Việt|English". */
  pattern: string
  /** Titles of the matching cards in the shared grammar catalog. */
  card?: string | string[]
  /** For a card kept at another level than the lesson's. */
  cardLevel?: 3 | 4 | 5
  note: Pair
  table?: string[][]
  examples: Example[]
}

export type Drill =
  | { kind: 'fill'; ja: string; kana: string; options: string[]; hint: Pair }
  | { kind: 'order'; parts: string[]; hint: Pair; also: string[] }
  | { kind: 'meaning'; ja: string; kana: string; options: Pair[] }
  | { kind: 'hear'; ja: string; options: Pair[] }
  | { kind: 'reply' | 'quick' | 'reading' | 'writing' | 'similar' | 'usage'; ja: string; options: string[]; hint: Pair }
  | { kind: 'passage'; question: Pair; options: Pair[] }

export interface Content {
  guide: Pair
  kana?: string[][]
  words?: Word[]
  kanji?: KanjiNote[]
  points?: Point[]
  passage?: Example[]
  drills: Drill[]
}

// In every helper the first option is the right one. questions.ts mixes them.
/** A gap is written ＿. */
export const fill = (ja: string, kana: string, options: string, vi: string, en: string): Drill =>
  ({ kind: 'fill', ja, kana, options: options.split('|'), hint: [vi, en] })
/** The first part is given. List every other correct sentence that starts with it in `also`. */
export const order = (parts: string, vi: string, en: string, ...also: string[]): Drill =>
  ({ kind: 'order', parts: parts.split('|'), hint: [vi, en], also })
export const meaning = (ja: string, kana: string, ...options: Pair[]): Drill => ({ kind: 'meaning', ja, kana, options })
export const hear = (ja: string, ...options: Pair[]): Drill => ({ kind: 'hear', ja, options })
const pick = (kind: 'reply' | 'quick' | 'reading' | 'writing' | 'similar' | 'usage') =>
  (ja: string, options: string, vi: string, en: string): Drill => ({ kind, ja, options: options.split('|'), hint: [vi, en] })
export const reply = pick('reply')
/** A reply to something heard, not shown. */
export const quick = pick('quick')
/** The word to read or write is between brackets: 【学校】. */
export const reading = pick('reading')
export const writing = pick('writing')
export const similar = pick('similar')
/** A word, then sentences that use it. */
export const usage = pick('usage')
export const about = (question: Pair, ...options: Pair[]): Drill => ({ kind: 'passage', question, options })

/** "か カ ka, き キ ki". A dash leaves a gap in the chart. */
export const rows = (text: string) => text.split(',').map(cell => cell.trim().split(' '))
