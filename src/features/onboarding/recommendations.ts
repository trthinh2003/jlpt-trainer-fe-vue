import { tr } from '@/shared/i18n'
import { JlptLevel } from '@/shared/types/api'
import { assessLevelPlacement, assessPlacement, type PlacementAnswer, type PlacementTrack } from './placement'
import { placementQuizzes } from './quizzes'
import { catalogRouteBySkill, placementCatalogs } from './studyCatalogs'
import type { PlacementLevel, PlacementStudyPlan, PlacementStudySkill, StudyDestination } from './types'

interface StudyLink extends StudyDestination {
  label: string
}

interface Recommendation extends PlacementStudyPlan {
  title: string
  detail?: string
  score: number
  primary: StudyLink
  review?: StudyLink
  breakdown?: { label: string; score: number; total: number }[]
}

const beginnerRecommendations: Record<PlacementTrack, Omit<Recommendation, 'score'>> = {
  kana: {
    get title() { return tr('Bắt đầu N5 từ kana') },
    get detail() { return tr('Nghe và đọc theo 5 nguyên âm trước khi mở kho từ vựng N5.') },
    primary: { get label() { return tr('Mở từ vựng N5') }, route: 'vocabs', level: JlptLevel.N5 },
    practiceKana: true,
  },
  words: {
    get title() { return tr('Bắt đầu với từ vựng N5') },
    get detail() { return tr('Chọn vài từ trong kho, nghe cách đọc và thử ghi nhớ nghĩa.') },
    primary: { get label() { return tr('Học từ vựng N5') }, route: 'vocabs', level: JlptLevel.N5 },
  },
  sentences: {
    get title() { return tr('Thử đọc câu với ngữ pháp N5') },
    get detail() { return tr('Mở các mẫu câu N5 và thử hiểu ví dụ tiếng Nhật trước khi xem bản dịch.') },
    primary: { get label() { return tr('Học ngữ pháp N5') }, route: 'grammar', level: JlptLevel.N5 },
  },
}

function studyLink(skill: PlacementStudySkill, level: PlacementLevel, verb: string): StudyLink {
  const route = catalogRouteBySkill[skill]
  const { label } = placementCatalogs[route]
  return { label: `${verb} ${label} N${level}`, route, level }
}

export function recommendPlacement(quizLevel: PlacementLevel, answers: readonly PlacementAnswer[]): Recommendation {
  const quiz = placementQuizzes[quizLevel]
  if (quiz.level === JlptLevel.N5) {
    const { score, track } = assessPlacement(quiz.questions, answers)
    return { ...beginnerRecommendations[track], score }
  }

  const { level, score, skills, focus, review } = assessLevelPlacement(quiz, answers)
  const onTarget = level === quiz.level
  return {
    title: onTarget ? tr('Học tiếp N{0}', [level]) : tr('Củng cố N{0} trước', [level]),
    detail: onTarget ? undefined : tr('Ôn nhóm được gợi ý rồi thử lại quiz N{0}.', [quiz.level]),
    score,
    primary: studyLink(focus, level, onTarget ? tr('Học') : tr('Ôn')),
    review: review ? studyLink(review, quiz.foundation, tr('Ôn thêm')) : undefined,
    breakdown: skills.map(({ skill, score, total }) => ({
      label: placementCatalogs[catalogRouteBySkill[skill]].title, score, total,
    })),
  }
}
