import { pitch, type Kit } from './kit'

/** Small bells need more power than drums to be heard equally well. */
export const levels: Record<World, number> = { versus: .6, climb: .95, lanterns: .85, garden: 1.35, yatai: 1.5, race: .9, kaiwa: 1.2 }

export type World = 'versus' | 'climb' | 'lanterns' | 'garden' | 'yatai' | 'race' | 'kaiwa'
type Main = 'start' | 'hit' | 'combo' | 'miss' | 'won' | 'lost' | 'timeout'
type Extra = 'tap' | 'lane' | 'three' | 'go' | 'guest' | 'step'
export type Cue = Main | Extra
type Sound = (kit: Kit, at: number) => void

type Melody = 'koto' | 'marimba' | 'box' | 'bell' | 'shamisen'
function run(kit: Kit, voice: Melody, at: number, notes: string, gap: number, volume: number) {
  notes.split(' ').forEach((note, i) => { if (note !== '.') kit[voice](at + i * gap, pitch(note), volume) })
}
function chord(kit: Kit, voice: Melody, at: number, notes: string, volume: number) {
  // Strings are never struck at exactly the same time.
  run(kit, voice, at, notes, .018, volume)
}

function whoosh({ hiss }: Kit, at: number, volume = .22, length = .24) {
  hiss({ at, from: 500, to: 3400, q: 1.3, volume, attack: length * .55, fade: length * .45 })
}
function thud(kit: Kit, at: number, volume = .5) {
  kit.taiko(at, volume, 62)
  kit.hiss({ at, from: 900, to: 220, q: .6, volume: volume * .5, attack: .001, fade: .12 })
}
function slash({ hiss, tone }: Kit, at: number, volume = .2) {
  hiss({ at, from: 5200, to: 1500, q: 1.8, volume, attack: .012, fade: .16 })
  tone({ at: at + .02, hz: 2600, to: 1900, type: 'triangle', volume: volume * .3, fade: .22 })
}
function sparkle(kit: Kit, at: number, notes = 'E6 G6 B6 E7', volume = .05) { run(kit, 'bell', at, notes, .045, volume) }
/** A cartoon spring. */
function boing({ tone }: Kit, at: number, volume = .16, high = 1) {
  tone({ at, hz: 190 * high, to: 520 * high, type: 'triangle', volume, attack: .01, fade: .24, wobble: [19, 90] })
}
function rustle({ hiss }: Kit, at: number, volume = .1) {
  for (let i = 0; i < 4; i++) hiss({ at: at + i * .045, from: 3000 + i * 500, q: 1.1, volume: volume * (1 - i * .18), attack: .012, fade: .05, pan: i % 2 ? .3 : -.3 })
}
/** Quick rising chirps, like a happy little monkey. */
function chatter({ tone }: Kit, at: number, calls: number, volume = .09) {
  for (let i = 0; i < calls; i++) {
    const t = at + i * .13
    tone({ at: t, hz: 560 + (i % 2) * 110, to: 980 + (i % 2) * 150, type: 'triangle', volume, attack: .012, fade: .085, low: 2400 })
    tone({ at: t, hz: 1120 + (i % 2) * 220, to: 1960, volume: volume * .35, attack: .012, fade: .07 })
  }
}
function slideWhistle({ tone }: Kit, at: number, from: number, to: number, length: number, volume = .1) {
  tone({ at, hz: from, to, type: 'triangle', volume, attack: .03, hold: length * .7, fade: length * .3, low: 3000, wobble: [7, 22] })
}
function firework(kit: Kit, at: number, volume = .3, pan = 0) {
  kit.tone({ at, hz: 700, to: 2100, slide: .42, volume: volume * .12, attack: .05, hold: .3, fade: .1, pan })
  kit.hiss({ at: at + .46, from: 520, to: 130, type: 'lowpass', volume, attack: .003, fade: .7, pan })
  for (let i = 0; i < 12; i++) kit.hiss({ at: at + .62 + i * .055 + Math.random() * .04, from: 4200 + Math.random() * 2600, q: 3, volume: volume * .22 * (1 - i / 14), attack: .001, fade: .03, pan: pan + Math.random() * .5 - .25 })
}
function water({ tone }: Kit, at: number, drops: number, volume = .09) {
  for (let i = 0; i < drops; i++) {
    const hz = 520 + ((i * 7) % 5) * 130
    tone({ at: at + i * .062, hz, to: hz * 1.9, slide: .05, volume, attack: .004, fade: .07, pan: (i % 3 - 1) * .3 })
  }
}
function coins(kit: Kit, at: number, count: number, volume = .07) {
  for (let i = 0; i < count; i++) {
    kit.bell(at + i * .075, 2350 + (i % 3) * 310, volume, .32)
    kit.hiss({ at: at + i * .075, from: 8200, q: 2, volume: volume * .5, attack: .001, fade: .025 })
  }
}
function screech({ tone, hiss }: Kit, at: number, length: number, volume = .1) {
  hiss({ at, from: 2100, to: 1250, q: 7, volume: volume * 1.7, attack: .02, hold: length * .4, fade: length * .6 })
  for (const hz of [1130, 1420]) tone({ at, hz, to: hz * .72, type: 'sawtooth', volume: volume * .13, attack: .02, hold: length * .4, fade: length * .6, low: 2600, wobble: [31, 60] })
}
/** Voices blur into bright noise, clapping hands stay separate. */
function crowd({ hiss }: Kit, at: number, length: number, volume = .12) {
  for (const [from, q] of [[620, 2.2], [1150, 2.6], [2500, 2]]) hiss({ at, from, to: from * 1.12, q, volume, attack: .35, hold: length * .4, fade: length * .6 })
  for (let i = 0; i < length * 22; i++) hiss({ at: at + .15 + Math.random() * length * .85, from: 1300 + Math.random() * 900, q: 1.6, volume: volume * (.35 + Math.random() * .4), attack: .001, fade: .03, pan: Math.random() * 1.4 - .7 })
}

const sad = (kit: Kit, at: number, voice: Melody, notes: string, volume: number) => run(kit, voice, at, notes, .2, volume)

/** Each game has its own instruments, so a right answer sounds like what happens on the stage. */
export const cues: Record<World, Record<Main, Sound> & Partial<Record<Extra, Sound>>> = {
  versus: {
    start(kit, at) {
      for (const [i, gap] of [0, .2, .34, .44, .52, .58].entries()) kit.wood(at + gap, .12 + i * .02)
      kit.taiko(at + .74, .5)
      run(kit, 'koto', at + .74, 'D4 A4 D5', .05, .2)
    },
    hit(kit, at) {
      whoosh(kit, at, .2)
      slash(kit, at + .2)
      thud(kit, at + .27, .42)
      run(kit, 'koto', at + .27, 'A5 D6', .06, .17)
    },
    combo(kit, at) {
      whoosh(kit, at, .24)
      for (const [i, gap] of [.16, .25, .34].entries()) slash(kit, at + gap, .16 + i * .03)
      thud(kit, at + .36, .55)
      kit.hiss({ at: at + .36, from: 3800, to: 900, q: .5, volume: .16, attack: .002, fade: .6 })
      run(kit, 'koto', at + .36, 'D5 F5 A5 D6 F6', .045, .18)
      sparkle(kit, at + .5, 'A6 D7')
    },
    miss(kit, at) {
      // Yuki answers with ice.
      sparkle(kit, at + .08, 'G6 Eb6 C6', .05)
      thud(kit, at + .27, .34)
      for (let i = 0; i < 7; i++) kit.bell(at + .28 + i * .028, 2900 + ((i * 5) % 7) * 420, .022, .2)
      kit.koto(at + .3, pitch('Eb4'), .2)
      kit.koto(at + .42, pitch('D4'), .2)
    },
    won(kit, at) {
      run(kit, 'koto', at, 'D4 F4 A4 D5 F5 A5 D6', .085, .24)
      kit.taiko(at, .4)
      for (const gap of [.6, .75, .9]) kit.taiko(at + gap, .42)
      chord(kit, 'koto', at + .9, 'D4 A4 D5 F#5 A5 D6', .22)
      sparkle(kit, at + 1, 'D6 F#6 A6 D7')
    },
    lost(kit, at) {
      sad(kit, at, 'koto', 'A4 F4 Eb4 D4', .24)
      kit.taiko(at + .6, .4, 55)
    },
    timeout(kit, at) {
      for (const gap of [0, .16, .3, .42]) kit.wood(at + gap, .16, 940)
      kit.koto(at + .55, pitch('D4'), .24)
    },
  },
  climb: {
    start(kit, at) {
      run(kit, 'marimba', at, 'G4 C5 E5 G5 . G5 C6', .09, .22)
      chatter(kit, at + .7, 3)
    },
    hit(kit, at) {
      boing(kit, at + .05)
      rustle(kit, at + .4)
      run(kit, 'marimba', at + .1, 'E5 G5 C6', .1, .2)
    },
    combo(kit, at) {
      boing(kit, at + .05)
      boing(kit, at + .3, .16, 1.35)
      rustle(kit, at + .52, .12)
      run(kit, 'marimba', at + .05, 'C5 E5 G5 C6 E6 G6', .085, .2)
      chatter(kit, at + .6, 4)
    },
    miss(kit, at) {
      slideWhistle(kit, at, 1500, 620, .24, .06)
      kit.wood(at + .25, .34, 520)
      kit.bongo(at + .25, .4, 150)
      for (let i = 0; i < 4; i++) kit.bell(at + .36 + i * .09, 1500 + (i % 2) * 260, .025, .16)
    },
    won(kit, at) {
      run(kit, 'marimba', at, 'C5 E5 G5 C6 . G5 C6 E6', .1, .24)
      for (const [i, hz] of [240, 240, 330, 240, 330, 420].entries()) kit.bongo(at + .1 + i * .13, .22, hz)
      chatter(kit, at + .85, 7)
      rustle(kit, at + .8)
    },
    lost(kit, at) {
      slideWhistle(kit, at + .1, 1250, 230, .7)
      thud(kit, at + .85, .4)
      rustle(kit, at + .85, .14)
    },
    timeout(kit, at) { sad(kit, at, 'marimba', 'G5 E5 C5', .2) },
  },
  lanterns: {
    start(kit, at) {
      for (const gap of [0, .22, .44, .55, .66]) kit.taiko(at + gap, .38)
      kit.wood(at + .8, .22)
      run(kit, 'bell', at + .8, 'D6 G6', .1, .05)
    },
    hit(kit, at) {
      // The wick catches fire, then the wind bell under the lantern rings.
      kit.hiss({ at, from: 380, to: 1300, q: .8, volume: .2, attack: .07, fade: .22 })
      kit.bell(at + .08, pitch('B5'), .1, 1.1)
      kit.bell(at + .2, pitch('E6'), .09, 1.3)
    },
    combo(kit, at) {
      kit.hiss({ at, from: 380, to: 1500, q: .8, volume: .2, attack: .07, fade: .24 })
      run(kit, 'bell', at + .08, 'B5 E6 G6 B6', .09, .08)
      firework(kit, at + .1, .26)
    },
    miss(kit, at) {
      kit.wood(at, .24, 560)
      kit.wood(at + .15, .24, 470)
      kit.hiss({ at: at + .04, from: 1400, to: 340, q: .8, volume: .09, attack: .02, fade: .28 })
    },
    won(kit, at) {
      firework(kit, at, .3, -.4)
      firework(kit, at + .45, .3, .4)
      firework(kit, at + .95, .36)
      for (const gap of [0, .2, .4, .5, .6, .8]) kit.taiko(at + gap, .34)
      run(kit, 'bell', at + .1, 'D6 E6 G6 B6 D7', .13, .06)
    },
    lost(kit, at) {
      // A temple bell far away.
      for (const [ratio, volume] of [[1, .2], [2.01, .1], [2.98, .07], [4.2, .03]]) kit.tone({ at, hz: 146 * ratio, volume, attack: .006, fade: 2.6 / ratio ** .5, wobble: [1.6, 6] })
      sad(kit, at + .25, 'koto', 'E5 D5 B4', .14)
    },
    timeout(kit, at) { for (const [i, gap] of [0, .3].entries()) kit.wood(at + gap, .24, 760 - i * 120) },
  },
  garden: {
    start(kit, at) {
      water(kit, at, 9)
      run(kit, 'box', at + .25, 'F5 A5 C6 F6', .11, .11)
    },
    hit(kit, at) {
      water(kit, at, 5, .07)
      // A bud pops open.
      kit.tone({ at: at + .3, hz: 300, to: 900, slide: .05, volume: .14, attack: .004, fade: .08 })
      run(kit, 'box', at + .34, 'C6 F6 A6 C7', .065, .1)
    },
    combo(kit, at) { run(kit, 'box', at, 'F5 A5 C6 F6 A6 C7', .065, .11) },
    miss(kit, at) {
      kit.box(at, pitch('G5'), .1)
      kit.box(at + .17, pitch('E5'), .1)
      rustle(kit, at + .05, .05)
    },
    won(kit, at) {
      run(kit, 'box', at, 'F5 A5 C6 F6 . E6 F6 A6 . C7', .13, .12)
      for (let i = 0; i < 5; i++) kit.tone({ at: at + .5 + i * .16, hz: 2900 + (i % 2) * 500, to: 3700, slide: .06, volume: .035, attack: .01, fade: .06, pan: i % 2 ? .6 : -.6 })
    },
    lost(kit, at) { sad(kit, at, 'box', 'A5 F5 D5', .1) },
    timeout(kit, at) { sad(kit, at, 'box', 'A5 F5', .1) },
    tap(kit, at) {
      kit.tone({ at, hz: 420, to: 900, slide: .04, volume: .1, attack: .003, fade: .06 })
      kit.box(at + .03, pitch('A6'), .07)
    },
  },
  yatai: {
    start(kit, at) {
      kit.wood(at, .24)
      kit.wood(at + .2, .24)
      run(kit, 'shamisen', at + .4, 'D4 A4 D5', .07, .22)
    },
    hit(kit, at) {
      kit.hiss({ at, from: 5200, q: .6, volume: .06, attack: .02, hold: .12, fade: .3 })
      coins(kit, at + .12, 4)
      run(kit, 'koto', at + .16, 'D5 F5 A5 D6', .06, .18)
    },
    combo(kit, at) { coins(kit, at, 6) },
    miss(kit, at) {
      kit.shamisen(at, pitch('Eb4'), .26)
      kit.shamisen(at + .19, pitch('D4'), .26)
    },
    won(kit, at) {
      run(kit, 'koto', at, 'D4 A4 D5 F5 G5 A5 D6', .1, .22)
      coins(kit, at + .7, 9, .06)
      kit.wood(at + 1.5, .24)
      kit.wood(at + 1.68, .24)
    },
    lost(kit, at) { sad(kit, at, 'shamisen', 'A4 F4 D4', .22) },
    timeout(kit, at) { sad(kit, at, 'shamisen', 'A4 D4', .22) },
    // A dish lands on the wooden tray.
    tap(kit, at) {
      kit.bell(at, 1750 + Math.random() * 260, .045, .16)
      kit.wood(at, .12, 680)
    },
    // The bell on the curtain.
    guest(kit, at) { run(kit, 'bell', at, 'A6 E6 A6', .1, .035) },
  },
  kaiwa: {
    // The chime of a station.
    start(kit, at) { run(kit, 'bell', at, 'C6 E6 G6 . E6 C6', .15, .05) },
    hit(kit, at) { run(kit, 'box', at, 'G5 C6 E6', .08, .12) },
    combo(kit, at) { run(kit, 'box', at, 'C5 E5 G5 C6 E6', .07, .12) },
    miss(kit, at) { run(kit, 'marimba', at, 'E5 D5', .15, .16) },
    won(kit, at) {
      run(kit, 'box', at, 'C5 E5 G5 C6 . G5 C6 E6', .11, .12)
      sparkle(kit, at + .9, 'C6 E6 G6', .03)
    },
    lost(kit, at) { sad(kit, at, 'box', 'G5 E5 C5', .1) },
    timeout(kit, at) { sad(kit, at, 'box', 'G5 E5', .1) },
    // A rubber sole on the pavement.
    step(kit, at) { kit.hiss({ at, from: 620 + Math.random() * 180, to: 240, q: .7, volume: .055, attack: .004, fade: .07, pan: Math.random() * .2 - .1 }) },
  },
  race: {
    start(kit, at) {
      kit.tone({ at, hz: 62, to: 148, type: 'sawtooth', volume: .09, attack: .05, hold: .1, fade: .4, low: 520, wobble: [24, 120] })
    },
    three(kit, at) {
      kit.tone({ at, hz: 440, type: 'square', volume: .06, attack: .004, hold: .1, fade: .08, low: 2400 })
      kit.tone({ at, hz: 440, volume: .12, attack: .004, hold: .1, fade: .1 })
    },
    go(kit, at) {
      kit.tone({ at, hz: 880, type: 'square', volume: .07, attack: .004, hold: .34, fade: .16, low: 3200 })
      kit.tone({ at, hz: 880, volume: .13, attack: .004, hold: .34, fade: .2 })
      kit.hiss({ at: at + .05, from: 300, to: 1500, q: .8, volume: .14, attack: .1, fade: .5 })
    },
    lane(kit, at) {
      kit.hiss({ at, from: 1500, to: 2300, q: 5, volume: .07, attack: .012, fade: .1 })
      kit.tone({ at, hz: 620, to: 830, slide: .05, type: 'triangle', volume: .07, fade: .07 })
    },
    hit(kit, at) {
      kit.hiss({ at, from: 260, to: 2900, q: .9, volume: .26, attack: .26, fade: .6 })
      kit.tone({ at, hz: 180, to: 720, slide: .5, type: 'sawtooth', volume: .05, attack: .05, hold: .3, fade: .3, low: 1500 })
      run(kit, 'marimba', at, 'A5 C#6 E6 A6', .065, .17)
      sparkle(kit, at + .06, 'E6 A6', .04)
    },
    combo(kit, at) {
      kit.kick(at, .5)
      kit.hiss({ at, from: 240, to: 4600, q: .8, volume: .3, attack: .3, fade: .95 })
      kit.tone({ at, hz: 160, to: 1250, slide: .7, type: 'sawtooth', volume: .055, attack: .05, hold: .5, fade: .5, low: 2000 })
      run(kit, 'marimba', at, 'E5 A5 C#6 E6 A6 C#7', .06, .18)
      sparkle(kit, at + .3, 'A6 C#7 E7 A7')
    },
    miss(kit, at) {
      screech(kit, at, .75)
      kit.bongo(at + .06, .34, 130)
      slideWhistle(kit, at + .3, 880, 320, .5, .06)
    },
    won(kit, at) {
      for (const [notes, gap] of [['A4 C#5 E5', 0], ['A4 C#5 E5', .15], ['A4 C#5 E5', .3], ['D5 F#5 A5', .45], ['E5 G#5 B5', .75], ['A5 C#6 E6', 1.05]] as const) {
        for (const note of notes.split(' ')) kit.lead(at + gap, pitch(note), gap > 1 ? .7 : .1, .05)
        kit.snare(at + gap, .14)
      }
      kit.kick(at + 1.05, .5)
      crowd(kit, at + .5, 2.8)
      sparkle(kit, at + 1.1, 'A6 C#7 E7 A7')
    },
    lost(kit, at) {
      // The motor coughs a few times and gives up.
      for (const [i, gap] of [0, .17, .37, .62].entries()) {
        kit.tone({ at: at + gap, hz: 120 - i * 14, to: 52, type: 'sawtooth', volume: .12, attack: .004, fade: .13, low: 620 })
        kit.hiss({ at: at + gap, from: 700, to: 260, q: .7, volume: .16, attack: .003, fade: .12 })
      }
      slideWhistle(kit, at + .85, 560, 210, .6, .07)
    },
    timeout(kit, at) { for (const gap of [0, .18, .36]) kit.tone({ at: at + gap, hz: 520 - gap * 300, type: 'square', volume: .06, hold: .06, fade: .08, low: 2200 }) },
  },
}
