import type { World } from './cues'
import { createKit, pitch, type Kit } from './kit'

/** Original music. Bars are split by "|" and their notes share the bar evenly. "-" holds a note, "." is a rest. */
export type Voice = 'koto' | 'shamisen' | 'box' | 'marimba' | 'flute' | 'lead' | 'bass' | 'pad' | 'bell'
type Drum = 'taiko' | 'rim' | 'kick' | 'snare' | 'hat' | 'shaker' | 'bongo' | 'tom' | 'wood' | 'gong' | 'bird' | 'cricket'
interface Part {
  voice?: Voice
  drum?: Drum
  volume: number
  line: string
  /** The melody. A race track can give it to another instrument. */
  solo?: boolean
}
export interface Tune {
  tempo: number
  swing?: number
  level: number
  parts: Part[]
}

const chords: Record<string, string[]> = {
  C: ['C', 'E', 'G'], 'C#m': ['C#', 'E', 'G#'], D: ['D', 'F#', 'A'], Dm: ['D', 'F', 'A'], E: ['E', 'G#', 'B'], Em: ['E', 'G', 'B'],
  F: ['F', 'A', 'C'], 'F#m': ['F#', 'A', 'C#'], G: ['G', 'B', 'D'], Gm: ['G', 'Bb', 'D'], A: ['A', 'C#', 'E'], Am: ['A', 'C', 'E'], Bb: ['Bb', 'D', 'F'],
}
const order = 'C C# Db D D# Eb E F F# Gb G G# Ab A A# Bb B'.split(' ')
/** Writes a chord progression as a line. Numbers pick a chord tone, counting up through the octaves. */
function arpeggio(progression: string, pattern: string, octave: number) {
  return progression.split('|').map(bar => {
    const names = bar.trim().split(' ')
    const steps = pattern.split(' ')
    const size = steps.length / names.length
    return names.flatMap((name, i) => steps.slice(i * size, (i + 1) * size).map(step => {
      if (!/\d/.test(step)) return step
      const tones = chords[name]
      const tone = tones[Number(step) % 3]
      const wrapped = order.indexOf(tone) < order.indexOf(tones[0]) ? 1 : 0
      return tone + (octave + wrapped + Math.floor(Number(step) / 3))
    })).join(' ')
  }).join(' | ')
}
const beats = (pattern: string) => pattern.split('|').map(bar => [...bar.trim()].join(' ')).join(' | ')

const duel = 'Dm|Dm|Bb|Gm|Dm|Bb|A|Dm'
const jungle = 'C|C|F|C|Am|F|G|C'
const festival = 'G|G|C|G|Em|C|D|G'
const meadow = 'F|Am|Bb|C|F|Dm|Gm C|F'
const night = 'Dm|Dm|Gm|Dm|Bb|Am|Gm A|Dm'
const stroll = 'C|Am|F|G|Em|Am|Dm G|C'
const speedway = 'A|E|F#m|D|A|E|D E|A|D|E|C#m|F#m|D|E|A|E'

export const tunes: Record<World, Tune> = {
  versus: { tempo: 138, level: .5, parts: [
    { voice: 'flute', solo: true, volume: .075, line:
      `D5 - - F5 A5 - D5 - | A5 - - - . G5 F5 E5 | F5 - - D5 Bb4 - D5 F5 | G5 - - - . . Bb5 A5 | A5 - - F5 D5 - F5 A5 | Bb5 - A5 G5 F5 - G5 - | A5 - - E5 C#5 - E5 A5 | D5 - - - . . . . |
       A5 - D6 - C6 A5 - - | F5 - G5 - A5 - - . | Bb5 - F5 - D5 - - . | G5 A5 Bb5 - G5 D5 - - | F5 - D5 - A4 - - . | D5 F5 Bb5 - F5 D5 - - | E5 - A5 - G5 E5 C#5 - | D5 - - - . . . . |
       . | . | . | . | . | . | . | .` },
    { voice: 'koto', volume: .13, line: arpeggio(duel, '0 2 3 2 4 2 3 2', 4) },
    { voice: 'bass', volume: .15, line: arpeggio(duel, '0 . 0 0 . 0 2 0', 2) },
    { drum: 'taiko', volume: .26, line: beats('x..x..x.x...x.x. | x..x..x.x.x.xxx.') },
    { drum: 'rim', volume: .07, line: beats('..x...x...x..xx. | ..x...x...x.x.x.') },
    { drum: 'wood', volume: .06, line: beats('................ | ................ | ................ | ............x.x.') },
  ] },
  climb: { tempo: 116, level: .72, parts: [
    { voice: 'flute', solo: true, volume: .075, line:
      `E5 . G5 . C6 . A5 G5 | E5 . D5 . C5 - - . | F5 . A5 . C6 . D6 C6 | G5 - - . . . E5 G5 | A5 . C6 . E6 . D6 C6 | A5 . G5 . F5 - - . | G5 . B5 . D6 . B5 G5 | C6 - - . . . . . |
       . . G5 . E5 . G5 . | C6 - - . . . . . | . . A5 . F5 . A5 . | G5 - E5 . C5 . . . | . . E5 . A5 . C6 . | A5 - F5 . C5 . . . | D5 . G5 . B5 . D6 . | C6 . G5 . E5 . C5 . |
       . | . | . | . | . | . | . | .` },
    { voice: 'marimba', volume: .11, line: arpeggio(jungle, '0 2 1 2 3 2 1 2', 4) },
    { voice: 'bass', volume: .16, line: arpeggio(jungle, '0 . . 0 2 . 0 .', 2) },
    { drum: 'bongo', volume: .12, line: beats('x..x..x...x..x.. | x..x..x...x.xx..') },
    { drum: 'tom', volume: .12, line: beats('....x.....x...x. | ....x....x....xx') },
    { drum: 'shaker', volume: .035, line: beats('x.xxx.xxx.xxx.xx') },
    { drum: 'bird', volume: .02, line: beats('................ | ................ | ................ | ......x.x.......') },
  ] },
  lanterns: { tempo: 106, level: .52, parts: [
    { voice: 'flute', solo: true, volume: .08, line:
      `D5 E5 G5 - A5 G5 E5 - | D5 - E5 D5 B4 - - . | C5 D5 E5 - G5 E5 D5 C5 | D5 - - - . . B4 D5 | E5 G5 B5 - A5 G5 E5 G5 | A5 - G5 E5 C5 - D5 - | D5 E5 D5 A4 B4 - A4 - | G4 - - - . . . . |
       G5 - A5 B5 D6 - B5 - | A5 - G5 - E5 - - . | E5 - G5 - C6 - A5 G5 | B5 - - - . . . . | G5 - E5 - B4 - E5 - | E5 G5 A5 - G5 E5 C5 - | D5 - F#5 - A5 - F#5 - | G5 - - - . . . .` },
    { voice: 'koto', volume: .1, line: arpeggio(festival, '0 . 2 . 3 2 1 .', 4) },
    { voice: 'bass', volume: .13, line: arpeggio(festival, '0 - . 0 2 - 0 .', 2) },
    { drum: 'taiko', volume: .26, line: beats('x...x...x.x.x... | x...x...x..xx.x.') },
    { drum: 'rim', volume: .065, line: beats('..xx..xx..x..xx. | ..xx..xx..x.x.x.') },
    { drum: 'gong', volume: .022, line: beats('x.xxx.x.x.xxx.x.') },
  ] },
  garden: { tempo: 78, level: .95, parts: [
    { voice: 'box', solo: true, volume: .1, line:
      `A5 - C6 - A5 G5 F5 - | E5 - G5 - C5 - - . | D5 - F5 - Bb5 A5 F5 - | G5 - - - . C5 D5 E5 | F5 - A5 - C6 - A5 - | D6 - C6 A5 F5 - - . | G5 - Bb5 - G5 E5 C5 - | F5 - - - . . . . |
       C6 - A5 - F5 - A5 - | C6 - A5 - E5 - - . | D6 - Bb5 - F5 - G5 A5 | G5 - E5 - C5 - - . | A5 - - G5 F5 - C5 - | D5 - F5 - A5 - - . | Bb5 - G5 - E5 - G5 - | F5 - - - . . . . |
       . | . | . | . | . | . | . | .` },
    { voice: 'koto', volume: .085, line: arpeggio(meadow, '0 2 4 2 3 2 4 2', 3) },
    { voice: 'pad', volume: .012, line: arpeggio(meadow, '0 - - -', 4) },
    { voice: 'pad', volume: .012, line: arpeggio(meadow, '1 - - -', 4) },
    { voice: 'bass', volume: .1, line: arpeggio(meadow, '0 - 2 -', 2) },
    { drum: 'bird', volume: .018, line: beats('................ | ....x.x.x....... | ................ | ................ | ..........x..x.. | ................') },
  ] },
  yatai: { tempo: 86, swing: .16, level: .8, parts: [
    { voice: 'koto', solo: true, volume: .15, line:
      `D5 . F5 . A5 - G5 F5 | D5 - - . . . C5 D5 | G5 . Bb5 . A5 G5 F5 D5 | F5 - - . . . . . | D5 . F5 G5 Bb5 - . F5 | E5 . G5 . E5 D5 C5 . | D5 . G5 F5 E5 . A4 C#5 | D5 - - . . . . . |
       . | . | . | . | . | . | . | . |
       A5 - - . G5 F5 D5 . | F5 - D5 - A4 - - . | D5 . G5 . Bb5 - A5 G5 | A5 - - . . . . . | F5 . D5 . Bb4 - D5 . | C5 . E5 . G5 - E5 . | G5 . D5 . E5 . C#5 . | D5 - - . . . . . |
       . | . | . | . | . | . | . | .` },
    { voice: 'pad', volume: .011, line: arpeggio(night, '1 - - -', 3) },
    { voice: 'pad', volume: .011, line: arpeggio(night, '2 - - -', 3) },
    { voice: 'bass', volume: .17, line: arpeggio(night, '0 . . 2 3 . 2 .', 2) },
    { drum: 'shaker', volume: .025, line: beats('x..xx..xx..xx..x') },
    { drum: 'wood', volume: .035, line: beats('....x.......x...') },
    { drum: 'cricket', volume: .011, line: beats('x.......|........|..x.....') },
  ] },
  kaiwa: { tempo: 88, swing: .2, level: .7, parts: [
    { voice: 'marimba', solo: true, volume: .1, line:
      `G5 . E5 G5 C6 - B5 G5 | A5 - E5 . C5 - - . | F5 . A5 C6 A5 - F5 . | G5 - - . D5 . E5 F5 | G5 . B5 . E6 - D6 B5 | C6 - A5 . E5 - - . | F5 . A5 F5 B4 . D5 . | C5 - - . . . . . |
       . . E5 G5 E5 - C5 . | A4 - C5 E5 A5 - - . | C6 - A5 . F5 . A5 . | B5 - G5 . D5 - - . | E5 . G5 B5 G5 - E5 . | A5 . C6 . E6 - C6 . | D6 - A5 . B5 - G5 . | C6 - - . . . . . |
       . | . | . | . | . | . | . | .` },
    { voice: 'koto', volume: .07, line: arpeggio(stroll, '0 . 2 4 . 2 3 .', 3) },
    { voice: 'pad', volume: .01, line: arpeggio(stroll, '1 - - -', 4) },
    { voice: 'pad', volume: .01, line: arpeggio(stroll, '2 - - -', 3) },
    { voice: 'bass', volume: .13, line: arpeggio(stroll, '0 - . 2 3 - 2 .', 2) },
    { drum: 'shaker', volume: .02, line: beats('x.x.x.x.x.x.x.xx') },
    { drum: 'rim', volume: .03, line: beats('....x.......x... | ....x.......x..x') },
    { drum: 'bird', volume: .012, line: beats('................ | ................ | ......x.x....... | ................') },
  ] },
  race: { tempo: 152, level: .5, parts: [
    { voice: 'lead', solo: true, volume: .055, line:
      `E5 . A5 . C#6 B5 A5 . | B5 . G#5 . E5 - - . | F#5 . A5 . C#6 . E6 C#6 | D6 . C#6 . A5 - - . | E5 . A5 . C#6 B5 C#6 . | E6 . B5 . G#5 - - . | F#5 . A5 . G#5 . B5 . | A5 - - . E5 A5 C#6 E6 |
       F#5 - A5 - D6 - C#6 B5 | G#5 - B5 - E6 - - . | E5 - G#5 - C#6 - B5 G#5 | A5 - F#5 - C#5 - - . | D5 F#5 A5 D6 F#6 - E6 D6 | E6 - B5 - G#5 - B5 - | A5 - C#6 - E6 - - . | B5 . G#5 . E5 F#5 G#5 B5` },
    { voice: 'marimba', volume: .07, line: arpeggio(speedway, '0 2 3 2 4 2 3 2', 4) },
    { voice: 'bass', volume: .17, line: arpeggio(speedway, '0 3 0 3 0 3 2 3', 2) },
    { drum: 'kick', volume: .3, line: beats('x...x...x...x...') },
    { drum: 'snare', volume: .1, line: beats('....x.......x... | ....x.......x... | ....x.......x... | ....x.......x.xx') },
    { drum: 'hat', volume: .035, line: beats('..x...x...x...xx') },
  ] },
}

export interface Note { bar: number; at: number; length: number; name: string }
/** Reads a line. Times are measured in bars. */
export function notesOf(line: string) {
  const bars = line.split('|')
  const notes: Note[] = []
  let last: Note | undefined
  bars.forEach((text, bar) => {
    const steps = text.trim().split(/\s+/)
    steps.forEach((name, i) => {
      if (name === '-') {
        if (last) last.length += 1 / steps.length
      } else notes.push(last = { bar, at: i / steps.length, length: 1 / steps.length, name })
    })
  })
  return { bars: bars.length, notes: notes.filter(note => note.name !== '.') }
}

const drums: Record<Drum, (kit: Kit, at: number, volume: number) => void> = {
  taiko: (kit, at, volume) => kit.taiko(at, volume), rim: (kit, at, volume) => kit.wood(at, volume, 820), wood: (kit, at, volume) => kit.wood(at, volume),
  kick: (kit, at, volume) => kit.kick(at, volume), snare: (kit, at, volume) => kit.snare(at, volume), hat: (kit, at, volume) => kit.hat(at, volume),
  shaker: (kit, at, volume) => kit.shaker(at, volume), bongo: (kit, at, volume) => kit.bongo(at, volume), tom: (kit, at, volume) => kit.bongo(at, volume, 205),
  gong: (kit, at, volume) => kit.bell(at, 1980, volume, .14),
  bird(kit, at, volume) { for (let i = 0; i < 3; i++) kit.tone({ at: at + i * .09, hz: 2700 + i * 260, to: 3500, slide: .05, volume, attack: .012, fade: .05, pan: .5 }) },
  cricket(kit, at, volume) { for (let i = 0; i < 5; i++) kit.tone({ at: at + i * .055, hz: 4300, volume, attack: .012, fade: .03, pan: -.55 }) },
}

/** How long each sound rings after its written length, in seconds. */
const tails: Record<Voice | Drum, number> = {
  koto: 1.5, shamisen: .7, box: 1.1, marimba: .4, bell: 1.2, flute: .2, lead: .2, bass: .2, pad: .1,
  taiko: .5, rim: .08, kick: .24, snare: .16, hat: .07, shaker: .1, bongo: .16, tom: .16, wood: .08, gong: .2, bird: .3, cricket: .35,
}
const held = (voice?: Voice) => voice === 'flute' || voice === 'lead' || voice === 'bass' || voice === 'pad'
const loud = .5

/** Every different sound of a tune is calculated once, one after another. Playing it back costs almost nothing. */
export async function record({ tempo, parts }: Tune, solo?: Voice) {
  const bar = 240 / tempo
  const rate = 32_000
  const takes = new Map<string, { at: number; length: number }>()
  const jobs: ((kit: Kit) => void)[] = []
  let end = .02
  const score = parts.map(part => {
    const voice = part.solo ? solo ?? part.voice : part.voice
    const { bars, notes } = notesOf(part.line)
    return {
      volume: part.volume, bars,
      notes: notes.map(({ bar: index, at, length, name }) => {
        const seconds = length * bar
        const key = part.drum ?? (held(voice) ? `${voice} ${name} ${seconds.toFixed(3)}` : `${voice} ${name}`)
        let take = takes.get(key)
        if (!take) {
          const start = end
          take = { at: start, length: (held(voice) ? seconds : 0) + tails[part.drum ?? voice!] }
          takes.set(key, take)
          end += take.length + .02
          jobs.push(kit => {
            if (part.drum) drums[part.drum](kit, start, loud)
            else if (voice === 'flute' || voice === 'lead' || voice === 'bass' || voice === 'pad') kit[voice](start, pitch(name), seconds, loud)
            else kit[voice!](start, pitch(name), loud)
          })
        }
        return { bar: index, at, take }
      }),
    }
  })
  const studio = new OfflineAudioContext(1, Math.ceil(end * rate), rate)
  const kit = createKit(studio, studio.destination, 1)
  for (const job of jobs) job(kit)
  return { score, tape: await studio.startRendering() }
}
export type Recording = Awaited<ReturnType<typeof record>>

export function createPlayer({ ctx, out }: Kit, { tempo, swing = 0 }: Tune, { score, tape }: Recording) {
  const bar = 240 / tempo
  // The parts sit side by side, like players on a stage.
  const seats = score.map(({ volume }, i) => {
    const level = ctx.createGain()
    const side = ctx.createStereoPanner()
    level.gain.value = volume / loud
    side.pan.value = i ? (i % 2 ? -.32 : .32) * Math.min(1, i / 3) : 0
    level.connect(side).connect(out)
    return level
  })
  let next = ctx.currentTime + .1
  let count = 0

  function write(index: number, start: number) {
    score.forEach(({ bars, notes }, i) => {
      for (const { bar: own, at, take } of notes) {
        if (own !== index % bars) continue
        const late = swing && Math.round(at * 8) % 2 ? swing * bar / 8 : 0
        const source = ctx.createBufferSource()
        source.buffer = tape
        source.connect(seats[i])
        source.start(start + at * bar + late, take.at, take.length)
      }
    })
  }
  return {
    /** Writes the bars that begin before the given time. */
    fill(until: number) {
      // After a pause the music goes on from here instead of catching up.
      if (next < ctx.currentTime - .05) next = ctx.currentTime + .05
      while (next < until) {
        write(count++, next)
        next += bar
      }
    },
  }
}
