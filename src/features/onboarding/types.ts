import type { JlptLevel } from '@/shared/types/api'

export type PlacementLevel = JlptLevel.N5 | JlptLevel.N4 | JlptLevel.N3
export type PlacementStudySkill = 'word' | 'kanji' | 'sentence'
export type PlacementCatalogRoute = 'vocabs' | 'kanjis' | 'grammar'

export interface StudyDestination {
  route: PlacementCatalogRoute
  level: PlacementLevel
}

export interface PlacementStudyPlan {
  primary: StudyDestination
  review?: StudyDestination
  practiceKana?: boolean
}

export interface PlacementQuestion {
  id: string
  skill: 'kana' | PlacementStudySkill
  prompt: string
  japanese?: string
  options: readonly string[]
  optionsLang?: 'ja'
  correctOption: number
  image?: { src: string; alt: string }
}

export interface LevelPlacementQuestion extends PlacementQuestion {
  skill: PlacementStudySkill
  level: PlacementLevel
}

export interface LevelPlacementQuiz {
  level: Exclude<PlacementLevel, JlptLevel.N5>
  foundation: PlacementLevel
  questions: readonly LevelPlacementQuestion[]
}
