import { expect, test, type Page } from '@playwright/test'
import { inTurn, mockApi, signIn } from './api'

const busy = { status: 500, body: { error: 'Kho đang bận.' } }
const forbidden = { status: 403 }
const noPermission = 'Bạn không có quyền thay đổi kho học liệu.'
const dog = {
  id: 'vocab-1', word: '犬', reading: 'いぬ', meaning: 'chó cưng', exampleSentence: null, exampleSentenceMeaning: null, level: 5, hasImage: true,
}
const lesson = { id: 'lesson-1', title: 'Bài 1', description: null, level: 5, isHidden: false }
const workbook = { name: 'words.xlsx', mimeType: 'application/vnd.ms-excel', buffer: Buffer.from('demo') }
const picture = { name: 'dog.png', mimeType: 'image/png', buffer: Buffer.from('demo') }

function paged(items: unknown[]) {
  return { body: { items, totalCount: items.length, pageNumber: 1, pageSize: 20, totalPages: 1 } }
}

/** Half a second of silence, so the browser accepts the file. */
function silence(): Buffer {
  const samples = 4000
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + samples, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(8000, 24)
  header.writeUInt32LE(8000, 28)
  header.writeUInt16LE(1, 32)
  header.writeUInt16LE(8, 34)
  header.write('data', 36)
  header.writeUInt32LE(samples, 40)
  return Buffer.concat([header, Buffer.alloc(samples, 128)])
}

async function manage(page: Page, path: string, handlers: Parameters<typeof mockApi>[1]): Promise<string[]> {
  let manager = true
  await page.route('https://media.example.invalid/**', (route) => route.request().url().endsWith('.wav')
    ? route.fulfill({ contentType: 'audio/wav', body: silence() }) : route.abort())
  const unexpected = await mockApi(page, { 'GET /auth/me': () => ({ body: { canManageCatalog: manager } }), ...handlers })
  page.on('response', (response) => { if (response.status() === 403) manager = false })
  await page.goto(path)
  return unexpected
}

test.beforeEach(async ({ page }) => {
  await signIn(page)
  page.on('dialog', (dialog) => dialog.accept())
})

test('publishes an audio lesson after checking its lyrics and words', async ({ page }) => {
  const searches: (string | null)[] = []
  const unexpected = await manage(page, '/audio-lessons', {
    'GET /audio-lessons': () => paged([]),
    'GET /vocabs': (request) => {
      searches.push(new URL(request.url()).searchParams.get('search'))
      return searches.length === 1 ? busy : paged([dog])
    },
    'POST /audio-lessons/preview-lyrics': inTurn(busy, { body: [{ startMs: 0, text: '犬がいる。' }] }),
    'POST /audio-lessons': inTurn({ status: 409, body: { error: 'Bài này đã có.' } }, { body: 'lesson-1' }),
  })
  const alert = page.getByRole('alert')
  const toggle = page.getByRole('button', { name: 'Đăng bài nghe' })
  await toggle.click()
  await page.getByLabel('Tiêu đề').fill('Bài 1')
  await page.getByLabel('Audio MP3 hoặc WAV').setInputFiles({ name: 'a.wav', mimeType: 'audio/wav', buffer: silence() })
  await page.getByLabel('Ảnh bìa').setInputFiles(picture)
  await page.getByLabel('Lời Nhật có mốc thời gian').fill('[00:00.00]犬がいる。')
  await page.locator('#audio-english-lrc').setInputFiles({ name: 'en.lrc', mimeType: 'text/plain', buffer: Buffer.from('[00:00.00]There is a dog.') })
  await expect(page.getByLabel('Lời tiếng Anh, không bắt buộc')).toHaveValue('[00:00.00]There is a dog.')

  await page.getByRole('button', { name: 'Xem trước lời' }).click()
  await expect(alert).toHaveText('Kho đang bận.')
  await page.getByRole('button', { name: 'Xem trước lời' }).click()
  await expect(page.getByRole('button', { name: 'Đóng xem trước' })).toBeVisible()
  await expect(alert).toHaveCount(0)

  const search = page.getByLabel('Tìm từ vựng để ôn sau khi nghe')
  // Time stands still, so a busy machine cannot type too slowly.
  await page.clock.install()
  await page.clock.pauseAt(Date.now() + 60_000)
  await search.pressSequentially('いぬ')
  await expect(page.getByText('Đang tìm…')).toBeVisible()
  await page.clock.runFor(300)
  await expect(alert).toHaveText('Kho đang bận.')
  await search.pressSequentially('が')
  await search.press('Backspace')
  await page.clock.runFor(300)
  await page.clock.resume()
  await page.getByRole('button', { name: 'Chọn 犬' }).click()
  expect(searches).toEqual(['いぬ', 'いぬ'])
  await search.fill('')
  await expect(page.getByRole('button', { name: 'Chọn 犬' })).toHaveCount(0)
  await expect(page.getByText('Đang tìm…')).toHaveCount(0)

  await page.getByRole('button', { name: 'Xuất bản' }).click()
  await expect(alert).toHaveText('Bài này đã có.')
  await page.getByRole('button', { name: 'Xuất bản' }).click()
  await expect(page.getByText('Đã đăng bài nghe.')).toBeVisible()
  await expect(page.getByLabel('Tiêu đề')).toHaveCount(0)
  await expect(toggle).toBeEnabled()
  expect(unexpected).toEqual([])
})

test('adds English lyrics to a published lesson', async ({ page }) => {
  const saved: unknown[] = []
  const playback = (english: string | null) => ({ body: { audioUrl: 'https://media.example.invalid/a.wav', coverUrl: 'https://media.example.invalid/a.png',
    lyrics: [{ startMs: 0, text: '犬がいる。\ninu ga iru\nCó một con chó.', english }, { startMs: 100, text: '♪' }, { startMs: 200, text: '歩こう。' }] } })
  const unexpected = await manage(page, '/audio-lessons', {
    'GET /audio-lessons': () => paged([lesson]),
    'GET /audio-lessons/lesson-1/playback': () => playback(saved.length > 1 ? 'There is a dog.' : null),
    'PUT /audio-lessons/lesson-1/english-lyrics': (request) => {
      saved.push(request.postDataJSON())
      return saved.length === 1 ? busy : { status: 204 }
    },
  })
  await page.getByRole('button', { name: 'Nghe Bài 1' }).click()
  await page.getByRole('button', { name: 'Lời tiếng Anh của Bài 1' }).click()
  const form = page.getByRole('form', { name: 'Lời tiếng Anh của Bài 1' })
  await expect(form.getByRole('heading')).toBeFocused()
  await expect(form.getByRole('textbox')).toHaveCount(2)
  await form.getByLabel('Nạp lời Anh từ file .lrc').setInputFiles({ name: 'en.lrc', mimeType: 'text/plain',
    buffer: Buffer.from('[00:00.00]There is a dog.\n[00:09.00]Not in this song.') })
  await expect(form.getByRole('status')).toHaveText('Đã nạp 1 / 2 câu theo mốc thời gian. Bấm Lưu để áp dụng.')
  await form.getByLabel('歩こう。').fill("Let's walk.")
  await form.getByRole('button', { name: 'Lưu' }).click()
  await expect(form.getByRole('alert')).toHaveText('Kho đang bận.')
  await form.getByRole('button', { name: 'Lưu' }).click()
  await expect(page.getByText('Đã lưu lời tiếng Anh.')).toBeVisible()
  await expect(form).toHaveCount(0)
  expect(saved[1]).toEqual({ lyrics: "[00:00.000]There is a dog.\n[00:00.200]Let's walk." })

  const player = page.getByRole('region', { name: 'Trình phát bài nghe' })
  await expect(player.getByText('Có một con chó.')).toBeVisible()
  await page.getByRole('button', { name: 'Tùy chọn ngôn ngữ' }).click()
  await page.getByRole('combobox', { name: 'Nghĩa thẻ' }).selectOption('en')
  await expect(player.getByText('There is a dog.')).toBeVisible()
  await expect(player.getByText('inu ga iru')).toBeVisible()
  await expect(player.getByText('Có một con chó.')).toHaveCount(0)
  expect(unexpected).toEqual([])
})

test('closes the audio editor when the permission is gone', async ({ page }) => {
  await manage(page, '/audio-lessons', {
    'GET /audio-lessons': () => paged([]),
    'POST /audio-lessons/preview-lyrics': () => forbidden,
  })
  await page.getByRole('button', { name: 'Đăng bài nghe' }).click()
  await page.getByLabel('Audio MP3 hoặc WAV').setInputFiles({ name: 'a.wav', mimeType: 'audio/wav', buffer: silence() })
  await page.getByLabel('Lời Nhật có mốc thời gian').fill('[00:00.00]犬がいる。')
  await page.getByRole('button', { name: 'Xem trước lời' }).click()
  await expect(page.getByRole('alert')).toHaveText(noPermission)
  await expect(page.getByLabel('Tiêu đề')).toHaveCount(0)
})

test('reloads an audio lesson and offers its words at the end', async ({ page }) => {
  const playback = { body: {
    audioUrl: 'https://media.example.invalid/a.wav', coverUrl: 'https://media.example.invalid/a.png', lyrics: [{ startMs: 0, text: '犬がいる。' }],
  } }
  const unexpected = await manage(page, '/audio-lessons', {
    'GET /audio-lessons': () => paged([lesson]),
    'GET /audio-lessons/lesson-1/playback': inTurn(busy, playback),
    'GET /audio-lessons/lesson-1/words': inTurn(busy, { body: [dog] }),
  })
  await page.getByRole('button', { name: 'Nghe Bài 1' }).click()
  const player = page.getByRole('region', { name: 'Trình phát bài nghe' })
  await expect(player.getByText('Kho đang bận.')).toBeVisible()
  await player.getByRole('button', { name: 'Tải lại audio' }).click()
  await player.locator('audio').dispatchEvent('error')
  await expect(player.getByText('Chưa phát được audio. Hãy tải lại để tiếp tục.')).toBeVisible()
  await player.getByRole('button', { name: 'Tải lại audio' }).click()
  await expect(player.getByRole('button', { name: 'Tải lại audio' })).toHaveCount(0)
  await player.locator('audio').dispatchEvent('ended')
  await player.getByRole('button', { name: 'Tải lại từ vựng' }).click()
  await expect(player.getByText('chó cưng')).toBeVisible()
  await expect(player.getByText('Kho đang bận.')).toHaveCount(0)
  expect(unexpected).toEqual([])
})

for (const path of ['/audio-lessons', '/video-lessons']) {
  test(`hides a lesson from learners and shows it again on ${path}`, async ({ page }) => {
    const sent: unknown[] = []
    const replies = inTurn(busy, { status: 204 }, { status: 204 }, forbidden)
    const hidden = new Map([['lesson-2', 'Bài 2'], ['lesson-3', 'Bài 3']])
    page.on('response', (response) => {
      if (response.status() === 404) hidden.delete('lesson-2')
      if (response.status() === 403) hidden.clear()
    })
    const unexpected = await manage(page, path, {
      [`GET ${path}`]: () => paged([lesson, ...[...hidden].map(([id, title]) => ({ ...lesson, id, title, isHidden: true }))]),
      [`PUT ${path}/lesson-2/visibility`]: () => ({ status: 404 }),
      [`GET ${path}/lesson-3/playback`]: () => busy,
      [`PUT ${path}/lesson-1/visibility`]: (request) => {
        sent.push(request.postDataJSON())
        return replies(request)
      },
    })
    const marks = page.getByText('Đang ẩn', { exact: true })
    await expect(marks).toHaveCount(2)
    await page.getByRole('button', { name: 'Hiện Bài 2' }).click()
    await expect(page.getByRole('heading', { name: 'Bài 2' })).toHaveCount(0)
    await page.getByRole('button', { name: /^(Nghe|Xem) Bài 3$/ }).click()
    const player = page.getByRole('region', { name: /^Trình phát/ })
    await expect(player).toBeVisible()
    await page.getByLabel('Cấp JLPT').selectOption('5')
    await page.getByRole('button', { name: 'Ẩn Bài 1' }).click()
    await expect(page.getByRole('alert')).toHaveText('Kho đang bận.')
    await expect(marks).toHaveCount(1)
    await page.getByRole('button', { name: 'Ẩn Bài 1' }).click()
    await expect(page.getByText('Đã ẩn “Bài 1” với người học.')).toBeVisible()
    await expect(marks).toHaveCount(2)
    await page.getByRole('button', { name: 'Hiện Bài 1' }).click()
    await expect(page.getByText('Người học đã thấy lại “Bài 1”.')).toBeVisible()
    await expect(marks).toHaveCount(1)
    await page.getByRole('button', { name: 'Ẩn Bài 1' }).click()
    await expect(page.getByRole('alert')).toHaveText(noPermission)
    await expect(page.getByRole('button', { name: 'Ẩn Bài 1' })).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Bài 1' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Bài 3' })).toHaveCount(0)
    await expect(player).toHaveCount(0)
    expect(sent).toEqual([{ isHidden: true }, { isHidden: true }, { isHidden: false }, { isHidden: true }])
    expect(unexpected).toEqual([])
  })
}

test('reloads a video that was hidden or failed', async ({ page }) => {
  await manage(page, '/video-lessons', {
    'GET /video-lessons': () => paged([lesson, { ...lesson, id: 'lesson-2', title: 'Bài 2' }]),
    'GET /video-lessons/lesson-1/playback': inTurn({ status: 404 }, { body: { url: 'https://media.example.invalid/a.wav', expiresAt: '' } }),
    'GET /video-lessons/lesson-2/playback': inTurn(busy, { body: { url: 'https://media.example.invalid/a.wav', expiresAt: '' } }),
  })
  await page.getByRole('button', { name: 'Xem Bài 1' }).click()
  const player = page.getByRole('region', { name: 'Trình phát bài học' })
  await expect(player.getByRole('status')).toHaveText('Bài này đang ẩn hoặc đã gỡ.')
  await player.getByRole('button', { name: 'Tải lại video' }).click()
  await expect(player.locator('video')).toBeVisible()

  await page.getByRole('button', { name: 'Xem Bài 2' }).click()
  await expect(player.getByRole('status')).toHaveText('Kho đang bận.')
  await player.getByRole('button', { name: 'Tải lại video' }).click()
  await player.locator('video').dispatchEvent('error')
  await expect(player.getByRole('status')).toHaveText('Video không phát được. Hãy tải lại để tiếp tục.')
  await player.getByRole('button', { name: 'Tải lại video' }).click()
  await expect(player.locator('video')).toBeVisible()
})

test('creates, edits and deletes a word', async ({ page }) => {
  const created: unknown[] = []
  const unexpected = await manage(page, '/vocabs?level=5', {
    'GET /vocabs': () => paged([{ ...dog, hasImage: false }]),
    'POST /vocabs': (request) => {
      created.push(request.postDataJSON())
      return created.length === 1 ? { status: 409, body: { error: 'Từ này đã có.' } } : { body: 'vocab-2' }
    },
    'PUT /vocabs/vocab-1/content': inTurn(busy, { status: 204 }),
    'DELETE /vocabs/vocab-1': inTurn(busy, { status: 204 }, forbidden),
  })
  const alert = page.getByRole('alert')
  await page.getByRole('button', { name: '+ Thêm từ' }).click()
  await page.getByLabel('Từ *').fill('猫')
  await page.getByLabel('Cách đọc *').fill('ねこ')
  await page.getByLabel('Nghĩa *').fill(' ')
  await page.getByRole('button', { name: 'Lưu từ' }).click()
  await expect(alert).toHaveText('Vui lòng nhập từ, cách đọc và nghĩa.')
  await page.getByLabel('Nghĩa *').fill('mèo')
  await page.getByRole('button', { name: 'Lưu từ' }).click()
  await expect(alert).toHaveText('Từ này đã có.')
  await page.getByRole('button', { name: 'Lưu từ' }).click()
  await expect(page.getByRole('button', { name: 'Lưu từ' })).toHaveCount(0)
  expect(created[1]).toMatchObject({ word: '猫', reading: 'ねこ', meaning: 'mèo', level: 5 })

  await page.getByRole('button', { name: 'Sửa' }).click()
  await page.getByLabel('Nghĩa *').fill('con chó')
  await page.getByRole('button', { name: 'Lưu từ' }).click()
  await expect(alert).toHaveText('Kho đang bận.')
  await page.getByRole('button', { name: 'Lưu từ' }).click()
  await expect(page.getByRole('button', { name: 'Lưu từ' })).toHaveCount(0)

  const remove = page.getByRole('button', { name: 'Xóa', exact: true })
  await remove.click()
  await expect(alert).toHaveText('Kho đang bận.')
  await remove.click()
  await expect(alert).toHaveCount(0)
  await expect(remove).toBeEnabled()
  await remove.click()
  await expect(alert).toHaveText(noPermission)
  await expect(remove).toHaveCount(0)
  expect(unexpected).toEqual([])
})

test('replaces the picture of a word', async ({ page }) => {
  const unexpected = await manage(page, '/vocabs?level=5', {
    'GET /vocabs': () => paged([dog]),
    'GET /vocabs/vocab-1/image': inTurn(busy, { body: { url: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>')}` } }),
    'PUT /vocabs/vocab-1/image': inTurn({ status: 400, body: { error: 'Ảnh không đọc được.' } }, { status: 204 }),
    'DELETE /vocabs/vocab-1/image': () => forbidden,
  })
  await page.getByRole('button', { name: 'Sửa' }).click()
  const editor = page.getByRole('region', { name: 'Ảnh minh họa' })
  await editor.getByRole('button', { name: 'Tải lại ảnh' }).click()
  await expect(editor.getByRole('img')).toBeVisible()
  await editor.getByRole('img').dispatchEvent('error')
  await editor.getByRole('button', { name: 'Tải lại ảnh' }).click()
  await expect(editor.getByRole('img')).toBeVisible()

  await editor.getByLabel('Chọn ảnh').setInputFiles({ ...picture, buffer: Buffer.alloc(0) })
  await expect(editor.getByRole('alert')).toHaveText('Chọn ảnh có dung lượng từ 1 byte đến 5 MB.')
  await editor.getByLabel('Chọn ảnh').setInputFiles(picture)
  await editor.getByRole('button', { name: 'Lưu ảnh' }).click()
  await expect(editor.getByRole('alert')).toHaveText('Ảnh không đọc được.')
  await editor.getByRole('button', { name: 'Lưu ảnh' }).click()
  await expect(editor.getByText('Đã lưu ảnh minh họa.')).toBeVisible()
  await expect(editor.getByRole('alert')).toHaveCount(0)
  await expect(editor.getByRole('button', { name: 'Lưu ảnh' })).toBeDisabled()

  await editor.getByRole('button', { name: 'Gỡ ảnh' }).click()
  await expect(page.getByRole('alert')).toHaveText(noPermission)
  await expect(editor).toHaveCount(0)
  expect(unexpected).toEqual([])
})

test('checks a workbook before importing it', async ({ page }) => {
  const summary = { totalRows: 2, skippedDuplicateCount: 0, errors: [{ rowNumber: 3, message: 'Thiếu nghĩa.' }] }
  const unexpected = await manage(page, '/vocabs?level=5', {
    'GET /vocabs': () => paged([dog]),
    'GET /vocabs/import/template': inTurn(busy, { body: 'demo' }),
    'POST /vocabs/import/preview': inTurn({ status: 413 }, busy, { body: { ...summary, readyCount: 1 } }, forbidden),
    'POST /vocabs/import': inTurn(busy, { body: { ...summary, successCount: 1 } }),
  })
  await page.getByRole('button', { name: 'Nhập Excel' }).click()
  const alert = page.getByRole('alert')
  await page.getByRole('button', { name: 'Tải file mẫu' }).click()
  await expect(alert).toHaveText('Kho đang bận.')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Tải file mẫu' }).click()
  expect((await download).suggestedFilename()).toBe('vocab_import_template.xlsx')
  await expect(alert).toHaveCount(0)

  const file = page.getByLabel('File Excel')
  await file.setInputFiles({ ...workbook, name: 'words.txt' })
  await expect(alert).toHaveText('Chọn file .xlsx có dữ liệu và dung lượng tối đa 5 MB.')
  await file.setInputFiles(workbook)
  await expect(alert).toHaveCount(0)
  await page.getByRole('button', { name: 'Xem trước' }).click()
  await expect(alert).toHaveText('File vượt giới hạn tải lên.')
  await page.getByRole('button', { name: 'Xem trước' }).click()
  await expect(alert).toHaveText('Kho đang bận.')
  await page.getByRole('button', { name: 'Xem trước' }).click()
  await expect(page.getByText('1 / 2 dòng sẵn sàng nhập')).toBeVisible()
  await expect(alert).toHaveCount(0)

  await page.getByRole('button', { name: 'Xác nhận nhập' }).click()
  await expect(alert).toHaveText('Kho đang bận.')
  await page.getByRole('button', { name: 'Xác nhận nhập' }).click()
  await expect(page.getByText('Đã nhập 1 / 2 dòng')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Xem trước' })).toBeDisabled()

  await file.setInputFiles(workbook)
  await page.getByRole('button', { name: 'Xem trước' }).click()
  await expect(alert).toHaveText(noPermission)
  await expect(file).toHaveCount(0)
  expect(unexpected).toEqual([])
})

test('edits a kanji and drops the edit when another library opens', async ({ page }) => {
  const unexpected = await manage(page, '/kanjis', {
    'GET /kanjis': () => paged([{ id: 'kanji-1', character: '犬', onYomi: 'ケン', kunYomi: 'いぬ', meaning: 'chó cưng', strokeCount: 4, level: 5 }]),
    'GET /grammarpoints': () => paged([]),
    'PUT /kanjis/kanji-1/content': inTurn(busy, { status: 204 }, forbidden),
  })
  const save = page.getByRole('button', { name: 'Lưu', exact: true })
  const edit = page.getByRole('button', { name: 'Sửa 犬' })
  await edit.click()
  await page.getByLabel('Nghĩa').first().fill(' ')
  await save.click()
  await expect(page.getByRole('alert')).toHaveText('Nhập nghĩa của học liệu.')
  await page.getByLabel('Nghĩa').first().fill('con chó')
  await save.click()
  await expect(page.getByRole('alert')).toHaveText('Kho đang bận.')
  await save.click()
  await expect(save).toHaveCount(0)

  let release = () => {}
  const slow = new Promise<void>((resolve) => { release = resolve })
  await page.route('**/api/kanjis/kanji-1/content', async (route) => { await slow; await route.fallback().catch(() => {}) }, { times: 1 })
  await edit.click()
  await save.click()
  await expect(page.getByRole('button', { name: 'Đang lưu…' })).toBeVisible()
  await page.getByRole('link', { name: 'Ngữ pháp' }).click()
  await expect(page.getByRole('heading', { name: 'Kho ngữ pháp' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Đang lưu…' })).toHaveCount(0)
  release()
  await page.getByRole('link', { name: 'Kanji' }).click()
  await edit.click()
  await expect(save).toBeEnabled()
  await expect(page.getByRole('alert')).toHaveCount(0)
  expect(unexpected).toEqual([])
})

test('retries the permission check', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {
    'GET /auth/me': inTurn({ status: 500 }, { body: { canManageCatalog: true } }),
    'GET /kanjis': () => paged([]),
  })
  await page.goto('/kanjis')
  await expect(page.getByText('Chưa tải được quyền quản lý kho.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Nhập Excel' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Thử lại' }).click()
  await expect(page.getByRole('button', { name: 'Nhập Excel' })).toBeVisible()
  await expect(page.getByText('Chưa tải được quyền quản lý kho.')).toHaveCount(0)
})
