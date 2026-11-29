import type { LevelPlacementQuiz, PlacementQuestion, PlacementStudySkill } from './types'

export type PlacementTrack = 'kana' | 'words' | 'sentences'
export type PlacementAnswer = number | null | undefined

export function assessPlacement(
  questions: readonly PlacementQuestion[],
  answers: readonly PlacementAnswer[],
): { track: PlacementTrack; score: number } {
  const correct = questions.filter((question, index) => question.correctOption === answers[index])
  const score = correct.length
  const knowsKana = correct.some(question => question.skill === 'kana')

  if (!knowsKana && score < 3) return { track: 'kana', score }
  if (score >= 5) return { track: 'sentences', score }
  return { track: 'words', score }
}

const studySkills = ['word', 'kanji', 'sentence'] as const satisfies readonly PlacementStudySkill[]

export function assessLevelPlacement(
  { questions, level, foundation }: LevelPlacementQuiz,
  answers: readonly PlacementAnswer[],
) {
  const correct = new Set(questions.filter((question, index) => question.correctOption === answers[index]))
  const correctAtLevel = [...correct].filter(question => question.level === level).length
  const canStartLevel = correct.size >= 5 && correctAtLevel >= 3
  const skills = studySkills.map(skill => {
    const items = questions.filter(question => question.skill === skill)
    return {
      skill,
      score: items.filter(question => correct.has(question)).length,
      total: items.length,
      missedFoundation: items.some(question => question.level === foundation && !correct.has(question)),
    }
  })
  const ranked = [...skills].sort((left, right) => left.score / left.total - right.score / right.total)
  const weakest = ranked[0]
  const missedFoundation = ranked.find(skill => skill.missedFoundation)
  return {
    level: canStartLevel ? level : foundation,
    score: correct.size,
    skills,
    focus: (canStartLevel ? weakest : missedFoundation ?? weakest).skill,
    review: canStartLevel ? missedFoundation?.skill : undefined,
  }
}
