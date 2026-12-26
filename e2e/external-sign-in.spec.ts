import { createHash } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { account, mockApi, signIn } from './api'

const options = [
  { provider: 'Google', signInUrl: 'https://accounts.google.com/o/oauth2/v2/auth?client_id=demo' },
  { provider: 'GitHub', signInUrl: 'https://github.com/login/oauth/authorize?client_id=demo' },
]

/** Plays the provider: checks nothing, remembers the challenge and sends the browser straight back. */
async function mockProvider(page: Page, answer = (state: string) => `code=one-time&state=${state}`) {
  const asked: { challenge?: string | null } = {}
  await page.route(/accounts\.google\.com|github\.com/, (route) => {
    const url = new URL(route.request().url())
    asked.challenge = url.searchParams.get('code_challenge')
    const provider = url.hostname === 'github.com' ? 'github' : 'google'
    return route.fulfill({
      status: 302, headers: { location: `http://localhost:5175/login/${provider}?${answer(url.searchParams.get('state')!)}` },
    })
  })
  return asked
}

test('signs in with Google and returns to the requested page', async ({ page }) => {
  const asked = await mockProvider(page)
  let verifier = ''
  await mockApi(page, {
    'GET /auth/external': () => ({ body: options }),
    'POST /auth/external/google': (request) => {
      verifier = request.postDataJSON().codeVerifier
      expect(request.postDataJSON().code).toBe('one-time')
      return { body: { session: account, link: null } }
    },
    'GET /reviewcards/due': () => ({ body: [] }),
  })
  await page.goto('/login?redirect=/review')
  await page.getByRole('button', { name: 'Tiếp tục với Google' }).click()
  await expect(page).toHaveURL(/\/review$/)
  expect(createHash('sha256').update(verifier).digest('base64url')).toBe(asked.challenge)
})

test('links an existing account after asking for its password', async ({ page }) => {
  await mockProvider(page)
  await mockApi(page, {
    'GET /auth/external': () => ({ body: options }),
    'POST /auth/external/github': () => ({ body: { session: null, link: { ticket: 'ticket-1', email: account.email } } }),
    'POST /auth/external/link': (request) => {
      const { ticket, password } = request.postDataJSON()
      return ticket === 'ticket-1' && password === 'Initial123'
        ? { body: account } : { status: 401, body: { error: 'Email hoặc mật khẩu không đúng.' } }
    },
    'GET /reviewcards/due': () => ({ body: [] }),
  })
  await page.goto('/register?redirect=/review')
  await page.getByRole('button', { name: 'Tiếp tục với GitHub' }).click()
  await expect(page.getByText(account.email)).toBeVisible()
  await expect(page).toHaveURL(/\/login\/github$/)
  await page.getByLabel('Mật khẩu').fill('Wrong1234')
  await page.getByRole('button', { name: 'Gắn và đăng nhập' }).click()
  await expect(page.getByRole('alert')).toHaveText('Email hoặc mật khẩu không đúng.')
  await page.getByLabel('Mật khẩu').fill('Initial123')
  await page.getByRole('button', { name: 'Gắn và đăng nhập' }).click()
  await expect(page).toHaveURL(/\/review$/)
})

test('refuses answers this tab did not ask for', async ({ page }) => {
  const unexpected = await mockApi(page, { 'GET /auth/external': () => ({ body: options }) })
  await mockProvider(page, () => 'code=stolen&state=someone-else')
  await page.goto('/login')
  await page.getByRole('button', { name: 'Tiếp tục với Google' }).click()
  await expect(page.getByRole('alert')).toContainText('không còn hiệu lực')
  await page.getByRole('link', { name: 'Về trang đăng nhập' }).click()

  await page.unroute(/accounts\.google\.com|github\.com/)
  await mockProvider(page, (state) => `error=access_denied&state=${state}`)
  await page.getByRole('button', { name: 'Tiếp tục với Google' }).click()
  await expect(page.getByRole('alert')).toHaveText('Bạn đã hủy đăng nhập bằng Google.')
  expect(unexpected).toEqual([])
})

test('connects a provider from the account page after asking for the password', async ({ page }) => {
  await signIn(page)
  await mockProvider(page)
  const providers: string[] = []
  const unexpected = await mockApi(page, {
    'GET /auth/external': () => ({ body: options }),
    'GET /auth/sign-in-methods': () => ({ body: { hasPassword: true, providers } }),
    'POST /auth/external/github/connect': (request) => {
      expect(request.headers().authorization).toBe(`Bearer ${account.token}`)
      return { body: { session: null, link: { ticket: 'ticket-2', email: account.email } } }
    },
    'POST /auth/external/link': (request) => {
      expect(request.postDataJSON()).toEqual({ ticket: 'ticket-2', password: 'Initial123' })
      providers.push('GitHub')
      return { body: account }
    },
  })
  await page.goto('/account/password')
  await page.getByRole('button', { name: 'Gắn GitHub' }).click()
  await expect(page.getByRole('heading', { name: 'Gắn GitHub' })).toBeVisible()
  await page.getByLabel('Mật khẩu').fill('Initial123')
  await page.getByRole('button', { name: 'Gắn GitHub' }).click()
  await expect(page).toHaveURL(/\/account\/password$/)
  await expect(page.getByRole('button', { name: 'Gỡ GitHub' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Gắn Google' })).toBeVisible()

  await page.unroute(/accounts\.google\.com|github\.com/)
  await mockProvider(page, (state) => `error=access_denied&state=${state}`)
  await page.getByRole('button', { name: 'Gắn Google' }).click()
  await expect(page.getByRole('alert')).toHaveText('Bạn đã hủy gắn Google.')
  await page.getByRole('link', { name: 'Về trang tài khoản' }).click()
  await expect(page.getByRole('button', { name: 'Gắn Google' })).toBeVisible()
  expect(unexpected).toEqual([])
})

test('stops connecting when the active account changed during the redirect', async ({ page }) => {
  await signIn(page)
  await mockProvider(page)
  await page.addInitScript(() => {
    if (location.pathname !== '/login/github') return
    const other = { userId: 'user-2', email: 'other@example.invalid', displayName: 'Other', token: 'token-2' }
    localStorage.setItem('jlpt_user', JSON.stringify(other))
    localStorage.setItem('jlpt_token', other.token)
  })
  const unexpected = await mockApi(page, {
    'GET /auth/external': () => ({ body: options }),
    'GET /auth/sign-in-methods': () => ({ body: { hasPassword: false, providers: ['Google'] } }),
  })
  await page.goto('/account/password')
  await page.getByRole('button', { name: 'Gắn GitHub' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  expect(unexpected).toEqual([])
  await expect(page.getByRole('alert')).toContainText('không còn hiệu lực')
})

test('manages quick sign-in from the account page', async ({ page }) => {
  await signIn(page)
  let hasPassword = false
  await mockApi(page, {
    'GET /auth/external': () => ({ body: [] }),
    'GET /auth/sign-in-methods': () => ({ body: { hasPassword, providers: ['Google'] } }),
    'DELETE /auth/external/google': () => ({ status: 200 }),
  })
  await page.goto('/account/password')
  await expect(page.getByText('Tài khoản này chưa có mật khẩu.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Gỡ Google' })).toHaveCount(0)

  hasPassword = true
  await page.reload()
  await expect(page.getByLabel('Mật khẩu hiện tại')).toBeVisible()
  await page.getByRole('button', { name: 'Gỡ Google' }).click()
  await expect(page.getByRole('heading', { name: 'Đăng nhập nhanh' })).toHaveCount(0)
})
