import { expect, test } from '@playwright/test'
import { mockApi, signIn } from './api'

const due = { 'GET /reviewcards/due': () => ({ body: [] }) }

test('N2 opens from N3, saves to its own endpoint and links back from the checkpoint', async ({ page }) => {
  await signIn(page)
  const saved: string[] = []
  const unexpected = await mockApi(page, {
    ...due,
    'PUT /path-progress/2': request => {
      saved.push(request.postDataJSON().active)
      return { status: 204 }
    },
  })
  await page.goto('/n3')
  await page.getByRole('link', { name: 'N2', exact: true }).click()
  await expect(page).toHaveURL(/\/n2$/)
  await expect(page.getByText('Đã xong 0 / 7 buổi')).toBeVisible()
  await expect(page.locator('#lesson-title')).toHaveText('Sách mới có chắc tốt hơn?')
  await page.getByRole('button', { name: /Bắt đầu luyện tập/ }).click()
  await expect.poll(() => saved).toContain('bookChoice')
  await page.reload()
  await expect(page.locator('.topline')).toContainText('Câu 1 /')
  await page.getByRole('button', { name: /Buổi 7 · Ôn chặng/ }).click()
  await expect(page.locator('.earlier button')).toHaveCount(6)
  await page.locator('.earlier').getByText('Đọc thông báo đổi lịch').click()
  await expect(page.locator('#lesson-title')).toHaveText('Đọc thông báo đổi lịch')
  await expect.poll(() => saved).toContain('eventNotice')
  expect(unexpected).toEqual([])
})

test('an English-speaking learner can resume the N2 lesson from another device on a phone', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-US', viewport: { width: 320, height: 680 } })
  try {
    const page = await context.newPage()
    await signIn(page)
    await mockApi(page, {
      ...due,
      'GET /path-progress': () => ({ body: [{ level: 2, active: 'eventDesk', lessons: [
        { id: 'eventDesk', step: -1, missed: [], round: 0, recap: false, completed: false },
      ] }] }),
    })
    await page.goto('/path')
    await expect(page).toHaveURL(/\/n2$/)
    await expect(page.locator('#lesson-title')).toHaveText('At the reception desk')
    await expect(page.getByText('First stage · From N3 to N2')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  } finally {
    await context.close()
  }
})
