import type { Content, Drill, KanjiNote, Word } from './content/kit'
import type { Pair } from './outline'

/** Japanese text with its kana, or a meaning. */
export type Option = { ja: string; kana?: string } | Pair

export interface Question {
  /** Vietnamese source text of the instruction. */
  task: string
  /** Japanese shown on the card. Hidden until solved when the question is heard. */
  cue?: string
  kana?: string
  /** Shown in place of a Japanese cue. */
  meaning?: Pair
  /** What the speaker reads. */
  audio?: string
  /** Kana of a single word the speaker reads. */
  reading?: string
  heard?: boolean
  passage?: boolean
  options: Option[]
  answer: number
  /** Pieces to arrange after the first one, and every accepted sentence. */
  order?: { first: string; sentences: string[] }
  hint: Pair
}

const same = (text: string): Pair => [text, text]
const label = (option: Option) => Array.isArray(option) ? option.join() : option.ja

function random(seed: string) {
  let state = 2166136261
  for (const letter of seed) state = Math.imul(state ^ letter.codePointAt(0)!, 16777619)
  return () => {
    state = state + 0x6D2B79F5 | 0
    let t = Math.imul(state ^ state >>> 15, 1 | state)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

/** Questions stay the same for a seed, so a reload returns to the same one. */
export function buildQuestions(content: Content, seed: string): Question[] {
  const { words = [], kanji = [], drills } = content
  const kana = (content.kana ?? []).filter(row => row.length > 1)
  const next = random(seed)
  function shuffle<T>(items: readonly T[]): T[] {
    const result = [...items]
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1))
      ;[result[i], result[j]] = [result[j], result[i]]
    }
    return result
  }
  // The right option comes first.
  function mix(question: Omit<Question, 'answer'>): Question {
    const options = shuffle(question.options)
    return { ...question, options, answer: options.indexOf(question.options[0]) }
  }
  function choices<T>(right: T, from: readonly T[], show: (item: T) => Option, sound: (item: T) => string): Option[] {
    const used = new Set([label(show(right))])
    const wrong = shuffle(from).filter(item => {
      if (sound(item) === sound(right) || used.has(label(show(item)))) return false
      used.add(label(show(item)))
      return true
    })
    return [right, ...wrong.slice(0, 3)].map(show)
  }

  const letters = shuffle(kana).slice(0, 6).map((row, i) => {
    const [letter, , sound] = row
    return i % 2
      ? mix({ task: 'Nghe rồi chọn chữ đúng.', cue: letter, audio: letter, heard: true,
          options: choices(row, kana, ([ja]) => ({ ja }), item => item[2]), hint: same(`${letter} · ${sound}`) })
      : mix({ task: 'Chữ này đọc thế nào?', cue: letter,
          options: choices(row, kana, item => same(item[2]), item => item[2]), hint: same(`${letter} · ${sound}`) })
  })

  const kanaOnly = kana.length > 0
  const written = ([text, reading]: Word): Option => kanaOnly || text === reading ? { ja: reading } : { ja: text, kana: reading }
  const meaning = (word: Word): Pair => [word[2], word[3]]
  const total = kanaOnly ? 3 : drills.length < 4 ? 12 : 8
  const wordQuestions = shuffle(words).slice(0, total).map((word, i) => {
    const [text, reading, vi, en] = word
    const cue = kanaOnly ? reading : text
    const hint: Pair = [`${reading} · ${vi}`, `${reading} · ${en}`]
    if (i % 3 === 1) {
      return mix({ task: 'Chọn từ đúng với nghĩa.', meaning: [vi, en], options: choices(word, words, written, item => item[1]), hint })
    }
    const heard = i % 3 === 2
    return mix({ task: heard ? 'Nghe rồi chọn nghĩa đúng.' : 'Từ này nghĩa là gì?', cue, audio: text, reading, heard,
      kana: cue === reading ? undefined : reading, options: choices(word, words, meaning, item => item[1]), hint })
  })

  // Words from the same lesson fill in when there are few kanji.
  const readings: KanjiNote[] = [...kanji, ...words.map<KanjiNote>(([text, reading]) => ['', '', '', '', '', text, reading])]
  const kanjiQuestions = shuffle(kanji).slice(0, 3).map(note => {
    const [character, , , vi, en, sample, reading] = note
    return mix({ task: 'Chọn cách đọc đúng.', cue: sample, reading,
      options: choices(note, kanji.length > 3 ? kanji : readings, item => ({ ja: item[6] }), item => item[6]),
      hint: [`${sample} · ${reading}. ${character}: ${vi}`, `${sample} · ${reading}. ${character}: ${en}`] })
  })

  return [...letters, ...wordQuestions, ...kanjiQuestions, ...drills.map(drill => mix(fromDrill(drill)))]
}

function fromDrill(drill: Drill): Omit<Question, 'answer'> {
  if (drill.kind === 'order') {
    const [first, ...pieces] = drill.parts
    const sentence = drill.parts.join('')
    return { task: 'Sắp xếp thành câu đúng.', meaning: drill.hint, options: pieces.map(ja => ({ ja })),
      order: { first, sentences: [sentence, ...drill.also] }, audio: sentence, hint: same(sentence + '。') }
  }
  if (drill.kind === 'passage') {
    return { task: 'Đọc đoạn văn rồi trả lời.', meaning: drill.question, passage: true, options: drill.options, hint: drill.options[0] }
  }
  if (drill.kind === 'meaning' || drill.kind === 'hear') {
    const heard = drill.kind === 'hear'
    return { task: heard ? 'Nghe rồi chọn nghĩa đúng.' : 'Câu này nghĩa là gì?', cue: drill.ja, audio: drill.ja, heard,
      kana: heard ? undefined : drill.kana || undefined, options: drill.options, hint: drill.options[0] }
  }
  const options = drill.options.map(ja => ({ ja }))
  if (drill.kind === 'fill') {
    // Several kana can complete a single word, so its meaning is shown: "かさ · cái ô".
    const [vi, en] = drill.hint.map(text => text.split(' · ')[1])
    return { task: 'Chọn từ điền vào chỗ trống.', meaning: vi ? [vi, en] : undefined, cue: drill.ja, kana: drill.kana || undefined, options, hint: drill.hint }
  }
  const heard = drill.kind === 'quick'
  const tasks = {
    reply: 'Chọn câu đáp phù hợp.', quick: 'Nghe rồi chọn câu đáp phù hợp.', reading: 'Từ trong ngoặc đọc thế nào?',
    writing: 'Từ trong ngoặc viết thế nào?', similar: 'Câu nào gần nghĩa nhất?', usage: 'Câu nào dùng đúng từ này?',
  }
  const spoken = heard || drill.kind === 'reply'
  return { task: tasks[drill.kind], cue: drill.ja, audio: spoken ? drill.ja : undefined, heard, options, hint: drill.hint }
}
