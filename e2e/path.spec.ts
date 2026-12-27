import { expect, test, type Page, type Request } from '@playwright/test'
import { mockApi, signIn } from './api'

const due = { 'GET /reviewcards/due': () => ({ body: [] }) }

function keepProgress(page: Page, active: string, lessons: Record<string, object> = {}) {
  return page.addInitScript((value) => {
    localStorage.setItem('jlpt.path.n5.v1:user-1', localStorage.getItem('jlpt.path.n5.v1:user-1') ?? value)
  }, JSON.stringify({ active, lessons }))
}

test('a beginner finishes a lesson from the placement page, sees the mistake and replays without losing credit', async ({ page }) => {
  await signIn(page)
  const unexpected = await mockApi(page, due)
  await page.goto('/onboarding')
  await page.getByRole('link', { name: /lộ trình N5/ }).click()
  await expect(page).toHaveTitle('Lộ trình học · JLPT Trainer')
  const panel = page.locator('.workspace')
  await panel.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
  const right: Record<string, string> = { あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o' }
  const words: Record<string, string> = { いえ: 'nhà', うえ: 'bên trên', あおい: 'xanh dương', あう: 'gặp' }
  const feedback = panel.locator('.feedback')
  for (let i = 1; i <= 8; i++) {
    await expect(panel.getByText(`Câu ${i} / 8`)).toBeVisible()
    if (await panel.getByRole('button', { name: 'Hiện chữ' }).isVisible()) await panel.getByRole('button', { name: 'Hiện chữ' }).click()
    const cue = await panel.locator('.cue b, .prompt').innerText()
    const letter = await panel.locator('.answers [lang=ja]').count() > 0
    const byMeaning = Object.keys(words).find((word) => words[word] === cue)
    const answer = byMeaning ?? (letter ? cue : right[cue] ?? words[cue]!)
    if (i === 1) {
      const wrong = panel.locator('.answers button').filter({ hasNotText: new RegExp(`^${answer}$`) })
      await wrong.first().dblclick()
      await expect(feedback).toHaveText('Thử lại nhé!')
      await wrong.nth(1).click()
      await expect(feedback).toContainText('·')
    }
    await panel.getByRole('button', { name: answer, exact: true }).click()
    await expect(feedback).toContainText('Đúng rồi!')
    await panel.locator('.forward').click()
  }
  await expect(panel.getByText('Đúng ngay lần đầu 7 / 8 câu.')).toBeVisible()
  await page.reload()
  await expect(panel.getByText('Bạn đã hoàn thành buổi 1!')).toBeVisible()
  await panel.getByRole('button', { name: 'Học lại buổi này' }).click()
  await expect(page.getByText('Đã xong 1 / 52 buổi')).toBeVisible()
  expect(unexpected).toEqual([])
})

test('a sentence is built piece by piece, and the last question of a stage earns its seal', async ({ page }) => {
  await signIn(page)
  await mockApi(page, due)
  const done = { step: 1, missed: [], round: 0, recap: true, completed: true }
  await keepProgress(page, 'compareReview', { past: done, wishes: done, colors: done, compareReview: { step: 5, missed: [], round: 0 } })
  await page.goto('/n5')
  const panel = page.locator('.workspace')
  const sentence = panel.getByRole('group', { name: 'Câu đang xếp' })
  const piece = (name: string) => panel.getByRole('button', { name, exact: true })
  for (const text of ['の', '花', '写真を', '撮りに', '行きます']) await piece(text).click()
  await expect(panel.locator('.feedback')).toHaveText('Thử lại nhé!')
  await piece('Xếp lại').click()
  await expect(sentence).toHaveText('公園へ')
  for (const text of ['花', 'の', '写真を', '撮りに', '行きます']) await piece(text).click()
  await expect(panel.locator('.feedback')).toContainText('公園へ花の写真を撮りに行きます')
  await panel.locator('.forward').click()
  await expect(panel.getByText('先週、家族と北海道へ旅行に行きました。')).toBeVisible()
  await panel.getByRole('checkbox', { name: 'Dịch nghĩa' }).check()
  await expect(panel.getByText('Tuyết rất đẹp.')).toBeVisible()
  for (const text of ['Cá', 'Đi Hokkaido vào mùa hè', 'Hôm qua không nóng.']) {
    await piece(text).click()
    await panel.locator('.forward').click()
  }
  await expect(panel.getByText('Bạn đã xong chặng So sánh và mong muốn!')).toBeVisible()
  await expect(panel.getByText('公園へ花の写真を撮りに行きます。')).toBeVisible()
})

test('dashboard resumes the lesson, and the phone layout keeps the question after a reload in English', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await signIn(page)
  await mockApi(page, due)
  await page.goto('/n5')
  await page.getByRole('button', { name: /Đã biết kana/ }).click()
  await expect(page.getByRole('heading', { name: 'Tự giới thiệu' })).toBeVisible()
  await page.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
  await page.getByRole('button', { name: 'Tùy chọn ngôn ngữ' }).click()
  await page.getByRole('combobox', { name: 'Giao diện' }).selectOption('en')
  await page.keyboard.press('Escape')
  const question = page.locator('.workspace')
  const before = await question.innerText()
  expect(before).toContain('Question 1 /')
  expect(before).not.toMatch(/[ăđơư]/)
  await page.reload()
  await expect.poll(() => question.innerText()).toBe(before)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.goto('/dashboard')
  await page.getByRole('link', { name: /Continue learning/ }).click()
  await expect(page.getByRole('heading', { name: 'Introducing yourself' })).toBeVisible()
  await expect(page).toHaveURL(/\/n5$/)
  await page.getByRole('button', { name: /Change lesson/ }).click()
  await page.getByRole('button', { name: /^A day/ }).click()
  await page.getByRole('button', { name: /Time and habits/ }).click()
  await expect(page.getByRole('heading', { name: 'Time and habits' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Going|Where, how/ })).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('deck additions need an exact match, and a whole lesson reports what the library lacks', async ({ page }) => {
  const saved: { cardType: number; referenceIds: string[] }[] = []
  await signIn(page)
  const unexpected = await mockApi(page, {
    ...due,
    'GET /vocabs': (request) => {
      const query = new URL(request.url()).searchParams
      const search = query.get('search')
      const items = search === '猫'
        ? [query.get('pageNumber') === '1' ? { id: 'wrong', word: '猫', reading: 'other', level: 5 } : { id: 'cat', word: '猫', reading: 'ねこ', level: 5 }]
        : search === '犬' ? [{ id: 'dog', word: '犬', reading: 'いぬ', level: 5 }] : []
      return { body: { items, totalPages: search === '猫' ? 2 : 1 } }
    },
    'GET /kanjis': () => ({ body: { items: [{ id: 'up', level: 5, character: '上' }], totalPages: 1 } }),
    'GET /grammarpoints': () => ({ body: { items: [{ id: 'similar', level: 5, pattern: '〜や〜' }, { id: 'and', level: 5, pattern: '〜や' }], totalPages: 1 } }),
    'POST /reviewcards/batch': (request) => {
      const { referenceIds } = request.postDataJSON()
      saved.push(request.postDataJSON())
      return { body: { addedIds: referenceIds.filter((id: string) => id !== 'cat'), alreadyAddedIds: referenceIds.filter((id: string) => id === 'cat'), missingIds: [] } }
    },
  })
  await keepProgress(page, 'existence')
  await page.goto('/n5')
  await page.getByRole('button', { name: 'Thêm 猫 vào bộ ôn' }).click()
  await expect(page.getByRole('status', { name: 'Đã có trong bộ ôn' })).toHaveCount(1)
  await page.getByRole('button', { name: 'Thêm 箱 vào bộ ôn' }).click()
  await expect(page.getByRole('alert')).toHaveText('Thẻ này chưa có trong kho.')
  expect(saved).toEqual([{ cardType: 0, referenceIds: ['cat'] }])
  await page.getByRole('button', { name: /Thêm cả bài vào bộ ôn/ }).click()
  await expect(page.getByText('✓ Đã thêm 3 thẻ vào bộ ôn. 1 thẻ đã có từ trước. Chưa có trong kho:')).toBeVisible()
  expect(saved.slice(1).sort((a, b) => a.cardType - b.cardType)).toEqual([
    { cardType: 0, referenceIds: expect.arrayContaining(['cat', 'dog']) },
    { cardType: 1, referenceIds: ['up'] },
    { cardType: 2, referenceIds: ['and'] },
  ])
  expect(unexpected).toEqual([])
})

test('cards asked for are still added after their lesson is left', async ({ page }) => {
  const saved: unknown[] = []
  let answerSearch = () => {}
  const searched = new Promise<void>((resolve) => { answerSearch = resolve })
  await signIn(page)
  await mockApi(page, {
    ...due,
    'GET /vocabs': () => ({ body: { items: [{ id: 'house', word: '家', reading: 'いえ', level: 5 }], totalPages: 1 } }),
    'POST /reviewcards/batch': (request) => {
      saved.push(request.postDataJSON())
      return { body: { addedIds: ['house'], alreadyAddedIds: [], missingIds: [] } }
    },
  })
  await page.route('**/api/vocabs?*', async (route) => {
    await searched
    await route.fallback()
  })
  await page.goto('/n5')
  await page.getByRole('button', { name: 'Thêm 家 vào bộ ôn' }).click()
  await page.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
  await expect(page.getByText('Câu 1 / 8')).toBeVisible()
  answerSearch()
  await expect.poll(() => saved).toEqual([{ cardType: 0, referenceIds: ['house'] }])
})

test('the progress page offers the path that matches the quiz result', async ({ page }) => {
  await signIn(page)
  await mockApi(page, due)
  const place = (level: number) => page.evaluate((value) =>
    localStorage.setItem('jlpt_placement_plan:user-1', JSON.stringify({ primary: { route: 'vocabs', level: value } })), level)
  const invitation = page.getByRole('link', { name: /buổi/ })
  await page.goto('/dashboard')
  await expect(invitation).toContainText('Bắt đầu lộ trình N5')
  await place(4)
  await page.reload()
  await expect(invitation).toContainText('Bắt đầu lộ trình N4')
  await place(3)
  await page.reload()
  await expect(page.getByRole('link', { name: 'Mở Từ vựng N3' })).toBeVisible()
  await expect(invitation).toContainText('Bắt đầu lộ trình N3')
  await page.goto('/n5')
  await page.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
  await page.goto('/dashboard')
  await expect(invitation).toContainText('Tiếp tục học')
})

test('the N4 path opens beside N5 and keeps its own progress', async ({ page }) => {
  await signIn(page)
  const unexpected = await mockApi(page, due)
  await page.goto('/n5')
  await page.getByRole('link', { name: 'N4', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Lộ trình N4' })).toBeVisible()
  await expect(page.getByText('Đã xong 0 / 44 buổi')).toBeVisible()
  await expect(page.locator('.workspace').getByRole('heading', { name: 'Có chuyện gì vậy?' })).toBeVisible()
  await page.getByRole('link', { name: 'Tiến độ', exact: true }).click()
  await page.getByRole('link', { name: 'Lộ trình', exact: true }).click()
  await expect(page).toHaveURL(/\/n4$/)
  expect(unexpected.filter((call) => !call.includes('/dashboard'))).toEqual([])
})

test('a lesson started on one device is finished on another, and a lost connection keeps the work', async ({ page, browser }) => {
  type Path = { level: number; active: string; lessons: { id: string; step: number }[] }
  const saved: Path[] = []
  let down = false
  const account = {
    ...due,
    'GET /path-progress': () => down ? { status: 503 } : { body: saved },
    'PUT /path-progress/5': (request: Request) => {
      if (down) return { status: 503 }
      const { active, lessons } = request.postDataJSON() as Path
      const kept = saved[0]?.lessons.filter(({ id }) => !lessons.some((lesson) => lesson.id === id)) ?? []
      saved[0] = { level: 5, active, lessons: [...kept, ...lessons] }
      return { status: 204 }
    },
  }
  const footer = (on: Page) => on.locator('footer')
  await signIn(page)
  const unexpected = await mockApi(page, account)
  await page.goto('/n5')
  await page.getByRole('button', { name: /Đã biết kana/ }).click()
  await page.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
  await expect(page.getByText('Câu 1 /')).toBeVisible()
  await expect(footer(page)).toContainText('Tiến độ được lưu vào tài khoản.')
  await expect.poll(() => saved[0]?.lessons.find(({ id }) => id === saved[0]!.active)?.step).toBe(0)

  const phone = await (await browser.newContext({ locale: 'vi-VN' })).newPage()
  await signIn(phone)
  unexpected.push(...await mockApi(phone, account))
  await phone.goto('/path')
  await expect(phone).toHaveURL(/\/n5$/)
  await expect(phone.getByRole('heading', { name: 'Tự giới thiệu' })).toBeVisible()
  await expect(phone.getByText('Câu 1 /')).toBeVisible()

  down = true
  await phone.getByRole('button', { name: /Bảng chữ/ }).click()
  await phone.getByRole('button', { name: /Năm nguyên âm/ }).click()
  await phone.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
  await expect(footer(phone)).toContainText('Chưa đồng bộ được với tài khoản.')
  await phone.reload()
  await expect(phone.getByText('Câu 1 / 8')).toBeVisible()
  down = false
  await phone.getByRole('button', { name: 'Thử lại' }).click()
  await expect(footer(phone)).toContainText('Tiến độ được lưu vào tài khoản.')
  expect(saved[0]).toMatchObject({ active: 'vowels', lessons: expect.arrayContaining([expect.objectContaining({ id: 'vowels', step: 0 })]) })

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Năm nguyên âm' })).toBeVisible()
  await phone.context().close()
  expect(unexpected).toEqual([])
})

test('reads aloud with whatever a phone reports, and says how to add a missing voice', async ({ browser }) => {
  const missing = 'Máy chưa có giọng tiếng Nhật. Vào Cài đặt, tìm “Chuyển văn bản thành giọng nói” rồi tải giọng Nhật.'
  const devices = [
    { voices: ['en_US', 'ja_JP'], starts: true, said: 1, message: '' },
    { voices: [], starts: true, said: 1, message: '' },
    { voices: [], starts: false, said: 1, message: missing },
    { voices: ['vi_VN', 'en_US'], starts: true, said: 0, message: missing },
  ]
  await Promise.all(devices.map(async ({ voices, starts, said, message }) => {
    const context = await browser.newContext({ locale: 'vi-VN', userAgent: 'Mozilla/5.0 (Linux; Android 15) Chrome/140.0 Mobile' })
    const page = await context.newPage()
    await signIn(page)
    await mockApi(page, due)
    await page.addInitScript(([voices, starts]) => {
      const spoken: string[] = []
      Object.assign(window, { spoken })
      Object.defineProperty(window, 'speechSynthesis', {
        value: Object.assign(new EventTarget(), {
          getVoices: () => voices.map((lang) => ({ lang, name: lang, voiceURI: lang, default: false })),
          cancel() {},
          speak(utterance: { lang: string; onstart?: () => void }) {
            spoken.push(utterance.lang)
            if (starts) utterance.onstart?.()
          },
        }),
      })
      Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class {} })
    }, [voices, starts] as const)
    await page.clock.install()
    await page.goto('/n5')
    const speaker = page.locator('.pronunciation').first()
    await speaker.getByRole('button').click()
    await page.clock.fastForward(5000)
    await expect(speaker.getByRole('button', { name: message ? /^Nghe/ : /^Dừng đọc/ })).toBeVisible()
    await expect(page.getByRole('alert')).toHaveText(message ? [message] : [])
    expect(await page.evaluate(() => (window as unknown as { spoken: string[] }).spoken)).toEqual(Array(said).fill('ja-JP'))
    await context.close()
  }))
})

test('the N3 path names its stages by meaning and points checkpoints back to their lessons', async ({ page }) => {
  await signIn(page)
  await mockApi(page, due)
  await page.addInitScript(() => localStorage.setItem('jlpt.path.n3.v1:user-1', JSON.stringify({ active: 'momentReview', lessons: {} })))
  await page.goto('/n4')
  await page.getByRole('link', { name: 'N3', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Lộ trình N3' })).toBeVisible()
  await expect(page.getByText('Đã xong 0 / 59 buổi')).toBeVisible()
  await expect(page.getByText('Minna')).toHaveCount(0)
  await page.locator('.earlier').getByRole('button', { name: 'Tranh thủ, đang dở' }).click()
  await expect(page.locator('.workspace').getByRole('heading', { name: 'Tranh thủ, đang dở' })).toBeVisible()
})
