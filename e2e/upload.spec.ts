import { once } from 'node:events'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, test, type Page } from '@playwright/test'
import { mockApi, signIn } from './api'

const video = { name: 'a.mp4', mimeType: 'video/mp4', buffer: Buffer.alloc(12 * 1024 * 1024) }

/** Mocked replies never report progress, so the file goes to a real server that waits to be told to read it. */
async function openForm(page: Page) {
  const server = createServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const received = once(server, 'request') as Promise<[IncomingMessage, ServerResponse]>
  await signIn(page)
  await mockApi(page, {
    'GET /auth/me': () => ({ body: { canManageCatalog: true } }),
    'GET /video-lessons': () => ({ body: { items: [], totalCount: 0, pageNumber: 1, pageSize: 20 } }),
  })
  await page.route('**/api/video-lessons', (route) => route.request().method() === 'POST'
    ? route.continue({ url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/` }) : route.fallback())
  await page.goto('/video-lessons')
  await page.getByRole('button', { name: 'Đăng video' }).click()
  await page.getByLabel('Tiêu đề').fill('Bài 1')
  await page.getByLabel(/^Video MP4/).setInputFiles(video)
  await page.getByRole('button', { name: 'Xuất bản' }).click()
  const [request, reply] = await received
  return { server, request, reply }
}

test('shows how much of a video has been sent, then waits for the server', async ({ page }) => {
  const { server, request, reply } = await openForm(page)
  const bar = page.getByRole('progressbar')
  await expect.poll(async () => Number(await bar.getAttribute('value'))).toBeGreaterThan(0)
  expect(Number(await bar.getAttribute('value'))).toBeLessThan(1)
  await expect(page.getByText(/^[1-9]\d?%$/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Xuất bản' })).toBeDisabled()

  let size = 0
  request.on('data', (chunk: Buffer) => { size += chunk.length })
  await once(request, 'end')
  expect(size).toBeGreaterThan(video.buffer.length)
  await expect(page.getByText('Máy chủ đang lưu bài…')).toBeVisible()
  await expect(bar).toHaveCount(0)

  reply.writeHead(201, { 'Content-Type': 'application/json' }).end('"lesson-1"')
  await expect(page.getByText('Đã đăng bài học.')).toBeVisible()
  server.close()
})

test('reports a lost connection and stops sending when the page is left', async ({ page }) => {
  const { server, request } = await openForm(page)
  await expect(page.getByText(/^[1-9]\d?%$/)).toBeVisible()
  request.socket.destroy()
  await expect(page.getByRole('alert')).toHaveText('Không thể kết nối tới máy chủ. Kiểm tra API đã chạy chưa.')
  await expect(page.getByRole('progressbar')).toHaveCount(0)

  const again = once(server, 'request') as Promise<[IncomingMessage, ServerResponse]>
  await page.getByRole('button', { name: 'Xuất bản' }).click()
  const [second] = await again
  await expect(page.getByText(/^[1-9]\d?%$/)).toBeVisible()
  const closed = new Promise((resolve) => second.once('error', () => {}).once('close', resolve))
  await page.getByRole('link', { name: 'Kanji' }).first().click()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  second.resume()
  await closed
  expect(second.complete).toBe(false)
  server.close()
})
