import { shuffle } from '../../shared/battle'

export const bedSize = 6

export interface Word {
  id: string
  word: string
  reading: string
  meaning: string
  exampleSentence?: string | null
  exampleSentenceMeaning?: string | null
}

export interface Plant extends Word {
  /** Already in the review deck and due today. */
  due: boolean
  slips: number
  bloomed: boolean
}

export interface GardenState {
  phase: 'asking' | 'told' | 'done'
  bed: Plant[]
  current: number
  choices: string[]
  last: { choice: string; right: boolean } | null
}

const clean = (text: string) => text.normalize().trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi')

/** Due words fill the bed first. Returns null when the words cannot make four different choices. */
export function createGarden(due: readonly Word[], others: readonly Word[], random = Math.random) {
  const seeds = new Map<string, Plant>()
  for (const word of due) if (!seeds.has(word.word)) seeds.set(word.word, { ...word, due: true, slips: 0, bloomed: false })
  for (const word of shuffle(others, random)) if (!seeds.has(word.word)) seeds.set(word.word, { ...word, due: false, slips: 0, bloomed: false })
  const bed = [...seeds.values()].slice(0, bedSize)
  const pool = [...due, ...others]
  const queue = bed.map((_, i) => i)

  function choicesFor(plant: Plant) {
    const used = new Set([clean(plant.meaning)])
    const wrong: string[] = []
    for (const { word, meaning } of shuffle(pool, random)) {
      if (wrong.length === 3) break
      if (word === plant.word || used.has(clean(meaning))) continue
      used.add(clean(meaning))
      wrong.push(meaning)
    }
    return shuffle([plant.meaning, ...wrong], random)
  }
  if (!bed.length || bed.some(plant => choicesFor(plant).length < 4)) return null

  let phase: GardenState['phase'] = 'asking'
  let current = queue[0]
  let choices = choicesFor(bed[current])
  let last: GardenState['last'] = null
  const snapshot = (): GardenState => ({ phase, bed: bed.map(plant => ({ ...plant })), current, choices, last })

  return {
    snapshot,
    answer(choice: string) {
      if (phase !== 'asking' || !choices.includes(choice)) return null
      const plant = bed[current]
      const right = choice === plant.meaning
      queue.shift()
      if (right) plant.bloomed = true
      else {
        plant.slips++
        // Ask again after two other words, while the answer is still fresh.
        queue.splice(2, 0, current)
      }
      last = { choice, right }
      phase = 'told'
      return snapshot()
    },
    next() {
      if (phase !== 'told') return null
      if (!queue.length) phase = 'done'
      else {
        phase = 'asking'
        current = queue[0]
        choices = choicesFor(bed[current])
      }
      return snapshot()
    },
  }
}
