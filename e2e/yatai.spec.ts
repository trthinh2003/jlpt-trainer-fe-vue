import { expect, test, type Page } from '@playwright/test'
import { mockApi, signIn } from './api'

test.use({ reducedMotion: 'reduce', viewport: { width: 844, height: 390 } })

/** A Japanese voice that finishes at once and keeps what it was asked to say. */
async function giveVoice(page: Page) {
  await page.addInitScript(() => {
    const said: string[] = []
    Object.assign(window, { said })
    Object.defineProperty(window, 'speechSynthesis', {
      value: Object.assign(new EventTarget(), {
        getVoices: () => [{ lang: 'ja-JP', name: 'Test', default: false }],
        cancel() {},
        speak(utterance: { text: string; onend?: () => void }) {
          said.push(utterance.text)
          setTimeout(() => utterance.onend?.())
        },
      }),
    })
    Object.assign(window, { SpeechSynthesisUtterance: class { constructor(public text: string) {} } })
  })
  return () => page.evaluate(() => (window as unknown as { said: string[] }).said)
}

const slots = (page: Page) => page.getByRole('group', { name: 'Món trong bếp' }).locator('.dish')
const serve = (page: Page) => page.getByRole('button', { name: 'Mời khách' })
const menuOf = (page: Page) => slots(page).evaluateAll(all => all.map(slot => slot.getAttribute('aria-label')!))

/** Reads an N5 order the way a learner would. */
function understand(order: string, menu: string[]) {
  const text = order.replace(/[^。]*はいりません。/, '').replace(/ラーメン(?=.*ねぎは入れないで)/, 'ねぎなしのラーメン')
  const amounts = [...text.matchAll(/([一二三四五六])[本杯枚個匹つ]/g)].map(([, digit]) => '一二三四五六'.indexOf(digit) + 1)
  return menu.map((name, slot) => ({ name, slot, at: text.search(new RegExp(name === 'ラーメン' ? '(?<!の)ラーメン' : name)) }))
    .filter(({ at }) => at >= 0).sort((a, b) => a.at - b.at).map(({ slot }, i) => ({ slot, n: amounts[i] }))
}
const written = (page: Page) => page.locator('.quiz .said').evaluate((line) => {
  const copy = line.cloneNode(true) as HTMLElement
  copy.querySelectorAll('rt').forEach(reading => reading.remove())
  return copy.textContent!.trim()
})

test('a guest orders aloud, corrects a wrong tray and the night counts once', async ({ page }) => {
  await signIn(page)
  const said = await giveVoice(page)
  const counted: string[] = []
  const unexpected = await mockApi(page, {
    'PUT /dashboard/stall-plays/:id': (request) => {
      counted.push(request.url().split('/').at(-1)!)
      return { status: counted.length === 1 ? 503 : 200 }
    },
  })
  await page.goto('/battle/yatai')
  await page.getByRole('button', { name: 'Mở quán' }).click()
  await expect(page.getByRole('list', { name: 'Thực đơn đêm nay' }).getByRole('listitem')).toHaveCount(8)
  await page.getByRole('button', { name: 'Đón khách' }).click()

  await expect(serve(page)).toBeDisabled()
  await expect(page.locator('.quiz .said')).toHaveCount(0)
  const menu = await menuOf(page)
  await expect.poll(async () => (await said()).length).toBe(1)
  const [heard] = await said()
  await page.getByRole('button', { name: 'Nghe lại' }).click()
  await expect.poll(async () => (await said()).length).toBe(2)
  const order = (await said())[1]
  expect(heard.endsWith(order) && heard.length > order.length).toBe(true)

  const wanted = understand(order, menu)
  const extra = menu.findIndex((_, slot) => wanted.every(item => item.slot !== slot))
  await slots(page).nth(extra).click()
  await serve(page).click()
  await expect(page.locator('.bubble')).toContainText(/んでいませんよ|をください|ねぎ/)
  await expect(page.locator('.quiz .said')).toBeVisible()
  await expect(page.locator('.quiz .said rt')).toHaveCount(0)
  await expect(page.locator('.quiz .meaning')).toHaveCount(0)
  await serve(page).click()
  await expect(page.locator('.quiz .meaning')).toContainText('Cho tôi')
  await page.getByRole('button', { name: `Bớt một ${menu[extra]}` }).click()

  for (let guest = 0; guest < 8; guest++) {
    if (guest) await page.getByRole('button', { name: 'Hiện chữ' }).click()
    for (const { slot, n } of understand(await written(page), menu)) for (let i = 0; i < n; i++) await page.keyboard.press(`Digit${slot + 1}`)
    await expect(serve(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByText(/Đúng món rồi!/)).toBeVisible()
    await expect(page.getByRole('button', { name: guest < 7 ? 'Khách tiếp theo' : 'Đóng quán' })).toBeFocused()
    await page.keyboard.press('Enter')
  }
  await expect(page.getByText('Đúng ngay lần đầu 7/8 khách, thu 29/32 xu.')).toBeVisible()
  const guests = page.getByRole('region', { name: 'Khách tối nay' })
  await expect(guests.getByRole('listitem')).toHaveCount(8)
  await expect(guests.getByText('Sai 2 lần')).toHaveCount(1)
  await guests.locator('summary').first().click()
  await expect(guests.locator('details[open] > p')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mở quán đêm nữa' })).toBeVisible()
  expect(counted).toHaveLength(2)
  expect(new Set(counted).size).toBe(1)
  expect(unexpected).toEqual([])
})

test('writes the orders without a voice, fits every screen and keeps serving without 3D', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined })
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return /webgl/.test(kind) ? null : Reflect.apply(original, this, [kind, ...rest])
    } as typeof original
  })
  await signIn(page)
  const unexpected = await mockApi(page, {})
  await page.goto('/battle/yatai')
  await expect(page.getByRole('button', { name: 'Khách nói' })).toBeDisabled()
  await page.getByRole('button', { name: 'N3', exact: true }).click()
  await page.getByRole('button', { name: 'Mở quán' }).click()
  await page.getByRole('button', { name: 'Đón khách' }).click()
  await expect(page.locator('.quiz .said')).toBeVisible()
  await expect(page.locator('.stage .guest')).toBeVisible()
  await slots(page).first().click()
  await expect(page.locator('.stage .counter img')).toHaveCount(1)
  for (const [width, height] of [[844, 390], [568, 320], [390, 844], [320, 568], [1366, 768]]) {
    await page.setViewportSize({ width, height })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
    for (const target of [slots(page).nth(7), serve(page)]) {
      await target.scrollIntoViewIfNeeded()
      await expect(target).toBeInViewport({ ratio: .9 })
    }
  }
  await page.getByRole('button', { name: 'Nghỉ tay' }).click()
  await expect(page.getByRole('button', { name: 'Mở quán' })).toBeVisible()
  expect(unexpected).toEqual([])
})
