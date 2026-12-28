import { tr } from '@/shared/i18n'
const words = [
  ['猫','Mèo','ねこ'], ['犬','Chó','いぬ'], ['花','Hoa','はな'], ['月','Mặt trăng','つき'],
  ['雨','Mưa','あめ'], ['雪','Tuyết','ゆき'], ['空','Bầu trời','そら'], ['水','Nước','みず'],
  ['山','Núi','やま'], ['川','Sông','かわ'], ['海','Biển','うみ'], ['風','Gió','かぜ'],
  ['鳥','Chim','とり'], ['星','Ngôi sao','ほし'], ['木','Cây','き'], ['魚','Cá','さかな'],
] as const

export const sampleWords = words.map(([word, meaning, reading]) => ({ id: '', word, reading, meaning }))

export function shuffle<T>(items: readonly T[], random: () => number) {
  const deck = [...items]
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const temp = deck[i]
    deck[i] = deck[j]
    deck[j] = temp
  }
  return deck
}

export type Phase = 'ready' | 'playing' | 'won' | 'lost' | 'timeout' | 'completed'

export interface BattleAnswer {
  reviewVocabId?: string | null
  prompt: string
  meaning: string
  choice: string
  right: boolean
  special: boolean
  responseMs: number
}

export const topStep = 10

/** Every 10 damage dealt is one step. A three-answer combo deals 20, which is two steps. */
export const stepOf = (health: readonly number[]) => Math.round((100 - health[1]) / 10)

export function summarize(answers: readonly BattleAnswer[]) {
  let streak = 0
  let best = 0
  for (const answer of answers) {
    streak = answer.right ? streak + 1 : 0
    best = Math.max(best, streak)
  }
  const mistakes = answers.filter(answer => !answer.right)
  return { total: answers.length, correct: answers.length - mistakes.length, best, mistakes }
}

/** Words answered right, each once. */
export const remembered = (answers: readonly BattleAnswer[]) =>
  [...new Set(answers.filter(answer => answer.right).map(answer => answer.prompt))]

export interface Stat { label: string; value: string }

export function answerStats(answers: readonly BattleAnswer[]): Stat[] {
  const { correct, total, best } = summarize(answers)
  return [{ get label() { return tr('Đúng') }, value: `${correct}/${total}` }, { get label() { return tr('Chuỗi tốt nhất') }, value: String(best) }]
}

export function elapsed({ phase, limitSeconds, answers }: { phase: Phase; limitSeconds: number | null; answers: readonly BattleAnswer[] }) {
  if (phase === 'timeout' && limitSeconds) return limitSeconds
  return Math.round(answers.reduce((sum, answer) => sum + answer.responseMs, 0) / 1000)
}

export function makeQuestions(random = Math.random) {
  return shuffle(words, random).map(([prompt, meaning]) => {
    const others = words.map(w => w[1]).filter(text => text !== meaning)
    const choices = shuffle([meaning, ...shuffle(others, random).slice(0, 3)], random)
    return { prompt, meaning, choices }
  })
}

export function createBattle(now = () => performance.now(), random = Math.random) {
  let deadline = 0
  let serial = 0
  let deck: ReturnType<typeof makeQuestions> = []
  let phase: Phase = 'ready'
  let health = [100, 100]
  let combo = 0
  let limitSeconds: number | null = null
  let seconds = Infinity
  let answers: BattleAnswer[] = []
  let shownAt = 0

  function snapshot() {
    const question = phase === 'playing' ? { ...deck[0], id: serial } : null
    return { phase, health: [...health], combo, seconds, limitSeconds, last: answers.at(-1) ?? null, question,
      answers: [...answers] }
  }

  function start(limit: number | null = null) {
    deck = makeQuestions(random)
    serial++
    phase = 'playing'
    health = [100, 100]
    combo = 0
    answers = []
    limitSeconds = limit
    seconds = limit ?? Infinity
    shownAt = now()
    deadline = shownAt + seconds * 1000
    return snapshot()
  }

  function tick(time = now()) {
    if (phase === 'playing') {
      seconds = Math.max(0, Math.ceil((deadline - time) / 1000))
      if (!seconds) phase = 'timeout'
    }
    return snapshot()
  }

  function submit(id: number, choice: string) {
    const time = now()
    const { question } = tick(time)
    if (!question || id !== serial || !question.choices.some(text => text === choice)) return null
    const { prompt, meaning } = deck.shift()!
    serial++
    const right = choice === meaning
    combo = right ? combo + 1 : 0
    const special = right && combo % 3 === 0
    const target = right ? 1 : 0
    const damage = right && !special ? 10 : 20
    health[target] = Math.max(0, health[target] - damage)
    answers.push({ prompt, meaning, choice, right, special, responseMs: time - shownAt })
    shownAt = time
    // With 16 questions one side always loses before the deck runs out.
    if (!health[target]) phase = right ? 'won' : 'lost'
    return snapshot()
  }

  return { start, tick, submit }
}
