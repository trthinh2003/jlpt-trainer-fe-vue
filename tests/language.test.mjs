import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import en from '../src/shared/i18n/en.json' with { type: 'json' }
import examples from '../src/shared/i18n/examples.en.json' with { type: 'json' }
import glossary from '../src/shared/i18n/glossary.json' with { type: 'json' }

let vite, locale, meanings
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  locale = await vite.ssrLoadModule('/src/shared/i18n/index.ts')
  meanings = await vite.ssrLoadModule('/src/shared/i18n/meanings.ts')
})
after(async () => { await vite?.close() })

test('saved preference overrides the first supported browser language', () => {
  const { preferredLanguage } = locale
  assert.equal(preferredLanguage('vi', ['en-US']), 'vi')
  assert.equal(preferredLanguage('invalid', ['ja', 'EN-GB', 'vi-VN']), 'en')
  assert.equal(preferredLanguage(null, ['vi-VN', 'en-US']), 'vi')
  assert.equal(preferredLanguage(null, ['ja']), 'vi')
})

test('both language catalogs render with all interpolation slots intact', () => {
  const { language, tr } = locale
  const args = ['first', 'second', 'third', 'fourth']
  for (const lang of ['en', 'vi']) {
    language.value = lang
    for (const [key, translation] of Object.entries(en)) {
      const slots = text => (text.match(/\{\d+\}/g) ?? []).sort()
      assert.ok(translation.trim(), key)
      assert.deepEqual(slots(key), slots(translation), key)
      const expected = lang === 'vi' ? key : translation.split(' | ')[0]
      assert.equal(tr(key, args), expected.replace(/\{(\d+)\}/g, (_, i) => args[i]), key)
    }
    assert.equal(tr('unrecognized API error'), 'unrecognized API error')
    assert.equal(tr('thẻ', 1), lang === 'vi' ? 'thẻ' : 'card')
    assert.equal(tr('thẻ', 0), lang === 'vi' ? 'thẻ' : 'cards')
    assert.equal(tr('thẻ', 2), lang === 'vi' ? 'thẻ' : 'cards')
  }
})

test('meaning preferences respect edits, homonyms and the original data', async () => {
  const { language, meaningPreference } = locale
  const { gloss, choiceLabels, meaningsReady } = meanings
  language.value = 'en'
  meaningPreference.value = 'auto'
  await meaningsReady()
  assert.equal(meanings.promptLabel('〜が（chủ ngữ）'), '〜が (subject)')
  assert.equal(meanings.promptLabel('Đăng nhập'), 'Đăng nhập')
  for (const [prompt, original, translation] of glossary) {
    assert.equal(gloss(original, prompt), translation, prompt)
  }
  assert.equal(gloss('năm', '年'), 'year')
  assert.equal(gloss('năm', '五'), 'five')
  assert.equal(gloss('năm'), 'year; five')
  assert.equal(gloss('nghĩa mới', '年'), 'nghĩa mới')
  assert.equal(gloss('nước', '国'), 'nước')
  const choices = ['con mèo', 'con chó']
  assert.deepEqual(choiceLabels(choices), ['cat', 'dog'])
  assert.deepEqual(choices, ['con mèo', 'con chó'])
  assert.deepEqual(choiceLabels(['mèo', 'con mèo', 'năm']), ['cat (mèo)', 'cat (con mèo)', 'year; five'])
  const edited = ['mèo', 'từ mới']
  assert.equal(choiceLabels(edited), edited)
  meaningPreference.value = 'vi'
  assert.equal(gloss('Mèo', '猫'), 'Mèo')
  meaningPreference.value = 'both'
  language.value = 'vi'
  assert.equal(gloss('Mèo', '猫'), 'Mèo · cat')
  meaningPreference.value = 'en'
  assert.equal(gloss('Mèo', '猫'), 'cat')
})

test('example sentences follow the language of meanings', async () => {
  const { language, meaningPreference } = locale
  const { exampleMeaning, meaningsReady } = meanings
  language.value = 'en'
  meaningPreference.value = 'auto'
  await meaningsReady()
  for (const [sentence, translation] of Object.entries(examples)) assert.equal(exampleMeaning(sentence, 'gốc'), translation)
  assert.equal(exampleMeaning('猫がいる。新しい。', 'Có mèo.'), 'Có mèo.')
  assert.equal(exampleMeaning('猫がいる。新しい。'), '')

  meaningPreference.value = 'both'
  assert.equal(exampleMeaning('りんごを一つだけ買いました。', 'Tôi chỉ mua một quả táo.'), 'Tôi chỉ mua một quả táo.\nI bought just one apple.')
  meaningPreference.value = 'vi'
  assert.equal(exampleMeaning('りんごを一つだけ買いました。', 'Tôi chỉ mua một quả táo.'), 'Tôi chỉ mua một quả táo.')
})
