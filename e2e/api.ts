import type { Page, Request } from '@playwright/test'

type Reply = { status?: number; body?: unknown }
type Handler = (request: Request) => Reply

export const account = { userId: 'user-1', email: 'learner@example.invalid', displayName: 'Learner' }

/** Lessons and conversations are kept on the device in most tests, beside an account that has none. */
const emptyAccount: Record<string, Handler> = {
  'GET /path-progress': () => ({ body: [] }),
  'PUT /path-progress/5': () => ({ status: 204 }),
  'PUT /path-progress/4': () => ({ status: 204 }),
  'PUT /path-progress/3': () => ({ status: 204 }),
  'PUT /path-progress/2': () => ({ status: 204 }),
  'GET /talk-results': () => ({ body: [] }),
  'PUT /talk-results': () => ({ status: 204 }),
  'PUT /dashboard/talk-plays/:id': () => ({ status: 204 }),
}

export async function mockApi(page: Page, own: Record<string, Handler>): Promise<string[]> {
  const handlers = { ...emptyAccount, ...own }
  const unexpected: string[] = []
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort())
  await page.route((url) => url.pathname.startsWith('/api/'), async (route) => {
    const request = route.request()
    const name = `${request.method()} ${new URL(request.url()).pathname.slice(4)}`
    const handler = handlers[name] ?? handlers[name.replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/, ':id')]
    if (!handler) unexpected.push(name)
    const { status = 200, body = {} } = handler?.(request) ?? { status: 404 }
    await route.fulfill(status === 204 ? { status } : { status, json: body })
  })
  return unexpected
}

export async function signIn(page: Page): Promise<void> {
  await page.addInitScript((user) => {
    if (sessionStorage.getItem('e2e_signed_in')) return
    sessionStorage.setItem('e2e_signed_in', '1')
    localStorage.setItem('jlpt_user', JSON.stringify({ ...user, signIn: 'first' }))
  }, account)
}

/** Answers with each reply once, then keeps repeating the last one. */
export function inTurn(...replies: Reply[]): Handler {
  return () => replies.length > 1 ? replies.shift()! : replies[0]!
}
