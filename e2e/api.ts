import type { Page, Request } from '@playwright/test'

type Reply = { status?: number; body?: unknown }
type Handler = (request: Request) => Reply

export const account = { userId: 'user-1', email: 'learner@example.invalid', displayName: 'Learner', token: 'token-1' }

export async function mockApi(page: Page, handlers: Record<string, Handler>): Promise<string[]> {
  const unexpected: string[] = []
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort())
  await page.route((url) => url.pathname.startsWith('/api/'), async (route) => {
    const request = route.request()
    const name = `${request.method()} ${new URL(request.url()).pathname.slice(4)}`
    const handler = handlers[name] ?? handlers[name.replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/, ':id')]
    if (!handler) unexpected.push(name)
    const { status = 200, body = {} } = handler?.(request) ?? { status: 404 }
    await route.fulfill({ status, json: body })
  })
  return unexpected
}

export async function signIn(page: Page): Promise<void> {
  await page.addInitScript((user) => {
    if (sessionStorage.getItem('e2e_signed_in')) return
    sessionStorage.setItem('e2e_signed_in', '1')
    localStorage.setItem('jlpt_token', user.token)
    localStorage.setItem('jlpt_user', JSON.stringify(user))
  }, account)
}

/** Answers with each reply once, then keeps repeating the last one. */
export function inTurn(...replies: Reply[]): Handler {
  return () => replies.length > 1 ? replies.shift()! : replies[0]!
}
