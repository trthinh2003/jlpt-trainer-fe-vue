import { expect, test, type Page } from '@playwright/test'
import { findTalk } from '../src/features/kaiwa/talks'
import { clipUrl } from '../src/shared/recordings'
import { plain } from '../src/shared/ruby'
import { mockApi, signIn } from './api'

/** A tenth of a second of silence. */
const silence = (() => {
  const wave = Buffer.alloc(44 + 1600)
  wave.write('RIFF'); wave.writeUInt32LE(36 + 1600, 4); wave.write('WAVEfmt ', 8); wave.writeUInt32LE(16, 16)
  wave.writeUInt16LE(1, 20); wave.writeUInt16LE(1, 22); wave.writeUInt32LE(8000, 24); wave.writeUInt32LE(16000, 28)
  wave.writeUInt16LE(2, 32); wave.writeUInt16LE(16, 34); wave.write('data', 36); wave.writeUInt32LE(1600, 40)
  return wave
})()

async function giveRecordings(page: Page, voices: string[], missing = () => false, device = true) {
  const clips: string[] = []
  await page.route('**/voice/voices.json', route => route.fulfill({ json: voices }))
  await page.route('**/voice/*/*.mp3', (route) => {
    clips.push(new URL(route.request().url()).pathname)
    return missing() ? route.fulfill({ status: 404 }) : route.fulfill({ body: silence, contentType: 'audio/wav' })
  })
  await page.addInitScript((device) => {
    const said: string[] = []
    Object.assign(window, { said })
    Object.defineProperty(window, 'speechSynthesis', {
      value: Object.assign(new EventTarget(), {
        getVoices: () => [{ lang: device ? 'ja-JP' : 'vi-VN', name: 'Device', default: true }],
        cancel() {},
        speak(utterance: { text: string; onend?: () => void }) {
          said.push(utterance.text)
          setTimeout(() => utterance.onend?.())
        },
      }),
    })
    Object.assign(window, { SpeechSynthesisUtterance: class { constructor(public text: string) {} } })
  }, device)
  return { clips, said: () => page.evaluate(() => (window as unknown as { said: string[] }).said) }
}

test('plays the recording, and the device reads a line that has none', async ({ page }) => {
  await signIn(page)
  await mockApi(page, { 'GET /reviewcards/due': () => ({ body: [] }) })
  let lost = false
  const { clips, said } = await giveRecordings(page, ['lesson'], () => lost)
  await page.goto('/n5')
  const speakers = page.locator('.pronunciation').getByRole('button')
  await speakers.nth(0).click()
  await expect.poll(() => clips).toHaveLength(1)
  await expect(speakers.nth(0)).toHaveAccessibleName(/^Nghe/)
  expect(clips[0]).toMatch(/^\/voice\/lesson\/[0-9a-f]{16}\.mp3$/)
  expect(await said()).toEqual([])

  lost = true
  await speakers.nth(1).click()
  await expect.poll(said).toHaveLength(1)
  await expect(speakers.nth(1)).toHaveAccessibleName(/^Nghe/)
  await speakers.nth(1).click()
  await expect.poll(said).toHaveLength(2)
  expect(clips).toHaveLength(2)
})

const guests = ['kappa', 'kitsune', 'tanuki', 'nekomata', 'yukionna', 'karakasa', 'oni', 'zashiki']

test('each guest of the stall speaks with their own voice', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  const { clips, said } = await giveRecordings(page, ['lesson', ...guests])
  await page.goto('/battle/yatai')
  await page.getByRole('button', { name: 'Mở quán' }).click()
  await page.getByRole('button', { name: 'Đón khách' }).click()
  await expect.poll(() => clips.length).toBeGreaterThan(1)
  expect(new Set(clips.map(clip => clip.split('/')[2])).size).toBe(1)
  expect(guests).toContain(clips[0].split('/')[2])
  expect(await said()).toEqual([])
})

test('an order that cannot be heard is written instead', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  const { clips, said } = await giveRecordings(page, ['lesson', ...guests], () => true, false)
  await page.goto('/battle/yatai')
  await page.getByRole('button', { name: 'Mở quán' }).click()
  await page.getByRole('button', { name: 'Đón khách' }).click()
  await expect(page.locator('.quiz .said')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Nghe lại' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Cách đọc' })).toBeVisible()
  expect(clips.length).toBeGreaterThan(0)
  expect(await said()).toEqual([])
})

test('people in the street and the learner say whole lines in their own voices', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  await page.addInitScript(() => localStorage.setItem('kotoba.avatar.v1', JSON.stringify({ hero: 'Ryu' })))
  const { clips, said } = await giveRecordings(page, ['lesson', 'florist', 'girl', 'boy'])
  await page.goto('/kaiwa/station?view=flat&with=florist')
  const [first] = findTalk('florist')!.turns
  await expect.poll(() => clips).toEqual([clipUrl('florist', plain(first!.say!.ja))])
  await page.locator('.choices button').first().click()
  await expect.poll(() => clips).toHaveLength(2)
  expect(first!.choices.map(({ ja }) => clipUrl('boy', plain(ja)))).toContain(clips[1])
  expect(await said()).toEqual([])
})

test('anyone can read the credits, on a small phone too', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/login')
  await page.getByRole('link', { name: 'Ghi công' }).click()
  await expect(page).toHaveTitle('Ghi công · JLPT Trainer')
  for (const name of ['VOICEVOX Nemo', 'VOICEVOX:ずんだもん', 'VOICEVOX:春日部つむぎ', 'OpenJLPT', 'Tatoeba', 'KanjiVG', 'Vue']) {
    await expect(page.getByRole('link', { name, exact: true })).toHaveAttribute('href', /^https:/)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  for (const file of ['/THIRD-PARTY-NOTICES.md', '/dependency-licenses.md', '/tatoeba-sentences.tsv']) {
    await expect(page.locator(`a[href="${file}"]`)).toBeVisible()
    expect(await (await page.request.get(file)).text()).not.toContain('<!doctype html>')
  }
})
