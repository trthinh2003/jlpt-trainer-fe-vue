import { JlptLevel } from '@/shared/types/api'
import { n3Questions } from './questions/n3'
import { n4Questions } from './questions/n4'
import { n5Questions } from './questions/n5'
import type { LevelPlacementQuiz, PlacementLevel, PlacementQuestion } from './types'

export const placementLevels: readonly PlacementLevel[] = [JlptLevel.N5, JlptLevel.N4, JlptLevel.N3]

export const placementQuizzes = {
  [JlptLevel.N5]: { level: JlptLevel.N5, questions: n5Questions },
  [JlptLevel.N4]: { level: JlptLevel.N4, foundation: JlptLevel.N5, questions: n4Questions },
  [JlptLevel.N3]: { level: JlptLevel.N3, foundation: JlptLevel.N4, questions: n3Questions },
} as const satisfies Record<
  PlacementLevel,
  LevelPlacementQuiz | { level: JlptLevel.N5; questions: readonly PlacementQuestion[] }
>
