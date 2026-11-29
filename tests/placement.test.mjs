import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, quizzes, questions, n4Questions, n3Questions, assessPlacement, recommendPlacement, JlptLevel
let studyPlan
const storage = new Map()
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')

before(async () => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  })
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  JlptLevel = (await vite.ssrLoadModule('/src/shared/types/api.ts')).JlptLevel
  quizzes = (await vite.ssrLoadModule('/src/features/onboarding/quizzes.ts')).placementQuizzes
  questions = quizzes[JlptLevel.N5].questions
  n4Questions = quizzes[JlptLevel.N4].questions
  n3Questions = quizzes[JlptLevel.N3].questions
  assessPlacement = (await vite.ssrLoadModule('/src/features/onboarding/placement.ts')).assessPlacement
  recommendPlacement = (await vite.ssrLoadModule('/src/features/onboarding/recommendations.ts')).recommendPlacement
  studyPlan = await vite.ssrLoadModule('/src/features/onboarding/studyPlan.ts')
})

after(async () => {
  await vite?.close()
  if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage)
  else delete globalThis.localStorage
})

test('beginner quiz provides two distinct illustrated questions and valid answer choices', () => {
  assert.equal(questions.length, 6)
  assert.equal(new Set(questions.map(question => question.id)).size, questions.length)
  const images = questions.flatMap(question => question.image ? [question.image] : [])
  assert.equal(images.length, 2)
  assert.notEqual(images[0].src, images[1].src)
  assert.ok(images.every(image => image.alt.trim()))
  for (const question of questions) {
    assert.ok(question.options[question.correctOption])
    assert.equal(new Set(question.options).size, question.options.length)
  }
})

test('unanswered and unsure choices lead to kana when there is no stronger evidence', () => {
  const answers = [null, undefined, questions[2].correctOption, null, null, null]
  assert.deepEqual(assessPlacement(questions, answers), { track: 'kana', score: 1 })
})

test('knowing some kana leads to vocabulary, and five correct answers lead to reading practice', () => {
  const answers = questions.map(question => question.correctOption)
  assert.deepEqual(assessPlacement(questions, answers.slice(0, 4)), { track: 'words', score: 4 })
  assert.deepEqual(assessPlacement(questions, answers.slice(0, 5)), { track: 'sentences', score: 5 })
})

test('level quizzes have five target questions and one foundation check per skill', () => {
  for (const level of [JlptLevel.N4, JlptLevel.N3]) {
    const quiz = quizzes[level]
    assert.equal(quiz.questions.length, 8)
    assert.equal(quiz.questions.filter(question => question.level === level).length, 5)
    const foundation = quiz.questions.filter(question => question.level === quiz.foundation)
    assert.deepEqual(foundation.map(question => question.skill).sort(), ['kanji', 'sentence', 'word'])
  }
  const allQuestions = [...questions, ...n4Questions, ...n3Questions]
  assert.equal(new Set(allQuestions.map(question => question.id)).size, allQuestions.length)
  for (const question of allQuestions) {
    assert.ok(question.options[question.correctOption])
    assert.equal(new Set(question.options).size, question.options.length)
  }
})

test('N4 recommendation includes an N5 Kanji review link for a missed foundation reading', () => {
  const answers = n4Questions.map(question => question.id === 'school-reading' ? null : question.correctOption)
  const result = recommendPlacement(JlptLevel.N4, answers)
  assert.equal(result.score, 7)
  assert.equal(result.primary.level, JlptLevel.N4)
  assert.deepEqual(result.review, { label: 'Ôn thêm Kanji N5', route: 'kanjis', level: JlptLevel.N5 })
  assert.deepEqual(result.breakdown.find(skill => skill.label === 'Kanji'), { label: 'Kanji', score: 2, total: 3 })
})

test('a weakness on N4 readings alone links to N4 Kanji practice', () => {
  const answers = n4Questions.map(question =>
    question.skill === 'kanji' && question.level === JlptLevel.N4 ? null : question.correctOption,
  )
  const result = recommendPlacement(JlptLevel.N4, answers)
  assert.deepEqual(result.primary, { label: 'Học Kanji N4', route: 'kanjis', level: JlptLevel.N4 })
  assert.equal(result.review, undefined)
})

test('moving to N4 requires five correct overall and three N4 answers', () => {
  const answers = n4Questions.map((question, index) => index < 5 ? question.correctOption : null)
  const result = recommendPlacement(JlptLevel.N4, answers)
  assert.equal(result.score, 5)
  assert.deepEqual(result.primary, { label: 'Ôn ngữ pháp N5', route: 'grammar', level: JlptLevel.N5 })
  assert.equal(result.review, undefined)
  assert.equal(recommendPlacement(JlptLevel.N4, Array(8).fill(null)).primary.level, JlptLevel.N5)
  const threshold = n4Questions.map((question, index) =>
    [0, 2, 3, 4, 5].includes(index) ? question.correctOption : null,
  )
  assert.equal(recommendPlacement(JlptLevel.N4, threshold).primary.level, JlptLevel.N4)
})

test('N3 recommends N3 practice and an N4 Kanji review link after a missed foundation reading', () => {
  const answers = n3Questions.map(question => question.skill === 'kanji' ? null : question.correctOption)
  const result = recommendPlacement(JlptLevel.N3, answers)
  assert.equal(result.score, 6)
  assert.deepEqual(result.primary, { label: 'Học Kanji N3', route: 'kanjis', level: JlptLevel.N3 })
  assert.deepEqual(result.review, { label: 'Ôn thêm Kanji N4', route: 'kanjis', level: JlptLevel.N4 })
})

test('a low N3 result selects the N4 foundation and offers an N3 retry', () => {
  const answers = n3Questions.map((question, index) => index < 5 ? question.correctOption : null)
  const result = recommendPlacement(JlptLevel.N3, answers)
  assert.equal(result.score, 5)
  assert.equal(result.title, 'Củng cố N4 trước')
  assert.deepEqual(result.primary, { label: 'Ôn ngữ pháp N4', route: 'grammar', level: JlptLevel.N4 })
  assert.match(result.detail, /thử lại quiz N3/)
  assert.equal(result.review, undefined)
})

test('the dashboard plan stores only catalog destinations per account and replaces the previous result', () => {
  const answers = n3Questions.map(question => question.skill === 'kanji' ? null : question.correctOption)
  studyPlan.saveStudyPlan('learner-a', recommendPlacement(JlptLevel.N3, answers))
  assert.deepEqual(JSON.parse(storage.get('jlpt_placement_plan:learner-a')), {
    primary: { route: 'kanjis', level: JlptLevel.N3 },
    review: { route: 'kanjis', level: JlptLevel.N4 },
  })
  assert.equal(studyPlan.readStudyPlan('learner-b'), undefined)

  studyPlan.saveStudyPlan('learner-a', recommendPlacement(JlptLevel.N5, Array(6).fill(null)))
  assert.deepEqual(studyPlan.readStudyPlan('learner-a'), {
    primary: { route: 'vocabs', level: JlptLevel.N5 },
    review: undefined,
    practiceKana: true,
  })
})

test('invalid stored plans are ignored and invalid optional links are dropped', () => {
  const key = 'jlpt_placement_plan:invalid'
  storage.set(key, '{invalid-json')
  assert.equal(studyPlan.readStudyPlan('invalid'), undefined)
  storage.set(key, JSON.stringify({ primary: { route: 'login', level: 3 } }))
  assert.equal(studyPlan.readStudyPlan('invalid'), undefined)
  storage.set(key, JSON.stringify({ primary: { route: 'grammar', level: 4 }, review: { route: 'kanjis', level: 1 } }))
  assert.deepEqual(studyPlan.readStudyPlan('invalid'), {
    primary: { route: 'grammar', level: JlptLevel.N4 },
    review: undefined,
    practiceKana: undefined,
  })
})

test('a browser storage write failure leaves the latest quiz plan usable in the current session', t => {
  const plan = { primary: { route: 'grammar', level: JlptLevel.N5 } }
  t.mock.method(globalThis.localStorage, 'setItem', () => { throw new Error('storage unavailable') })
  studyPlan.saveStudyPlan('ephemeral', plan)
  assert.equal(storage.has('jlpt_placement_plan:ephemeral'), false)
  assert.deepEqual(studyPlan.readStudyPlan('ephemeral')?.primary, plan.primary)
  assert.equal(studyPlan.readStudyPlan('other'), undefined)
})
