import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'

test('N2 starts with six book swap lessons and a checkpoint with its own reading', async () => {
  const vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const { outlines } = await vite.ssrLoadModule('/src/features/path/outline.ts')
    const { loadLesson } = await vite.ssrLoadModule('/src/features/path/content/index.ts')
    const { buildQuestions } = await vite.ssrLoadModule('/src/features/path/questions.ts')
    const { lessonCards } = await vite.ssrLoadModule('/src/features/path/cards.ts')
    const grammarLevels = new Map()
    const { default: templates } = await vite.ssrLoadModule('/src/features/kanji-drawing/data/templates.ts')
    const characters = new Set(templates.map(([character]) => character))
    const stage = outlines.n2[0]
    assert.equal(stage.lessons.length, 7)
    for (const [index, { id }] of stage.lessons.entries()) {
      assert.match(id, /^[a-zA-Z0-9]{1,40}$/)
      const content = await loadLesson('n2', stage.id, id)
      const questions = buildQuestions(content, id + ':0')
      assert.ok(questions.length >= 10 && questions.length < 100, id)
      assert.ok(questions.some(q => q.heard), id)
      if (index < 6) {
        assert.ok(content.words.length >= 6)
        const cards = lessonCards(content, 2)
        for (const point of content.points) {
          grammarLevels.set(point.card, cards.find(item => item.text === point.card)?.level)
        }
        assert.ok(content.points.every(point => point.examples.length && point.card))
        for (const [character] of content.kanji) assert.ok(characters.has(character), character)
      }
      if (index >= 5) {
        assert.ok(content.passage.length >= 4)
        assert.ok(questions.filter(q => q.passage).length >= 2)
      }
    }
    assert.equal(grammarLevels.get('〜わけではない'), 3)
    assert.equal(grammarLevels.get('〜までに'), 4)
    assert.equal([...grammarLevels.values()].filter(level => level === 2).length, 10)
    assert.match(stage.lessons.at(-1).id, /Review$/)
  } finally {
    await vite.close()
  }
})
