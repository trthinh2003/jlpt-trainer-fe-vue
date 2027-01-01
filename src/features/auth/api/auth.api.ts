import { request } from '@/shared/api/http'
import type { ExternalSignInRequest, ForgotPasswordRequest, LinkExternalLoginCommand, ResetPasswordCommand } from '@/shared/api/schema'
import type { ExternalOption, ProviderSlug } from '../external'
import type {
  AccountCapabilities, AuthResult, ChangePasswordRequest, ExternalSignInResult, LoginRequest, RegisterRequest, SignInMethods,
} from '../types'

export const authApi = {
  login(payload: LoginRequest): Promise<AuthResult> {
    return request('/auth/login', { method: 'POST', body: JSON.stringify(payload), handleUnauthorized: false })
  },
  register(payload: RegisterRequest): Promise<AuthResult> {
    return request('/auth/register', { method: 'POST', body: JSON.stringify(payload), handleUnauthorized: false })
  },
  /** Only the server can remove the cookie. */
  logout(): Promise<void> {
    return request('/auth/logout', { method: 'POST', handleUnauthorized: false })
  },
  externalOptions(signal?: AbortSignal): Promise<ExternalOption[]> {
    return request('/auth/external', { signal })
  },
  signInExternally(provider: ProviderSlug, code: string, codeVerifier: string): Promise<ExternalSignInResult> {
    return request(`/auth/external/${provider}`, {
      method: 'POST', body: JSON.stringify({ code, codeVerifier } satisfies ExternalSignInRequest), handleUnauthorized: false, timeoutMs: 30_000,
    })
  },
  connectExternal(provider: ProviderSlug, code: string, codeVerifier: string): Promise<ExternalSignInResult> {
    return request(`/auth/external/${provider}/connect`, {
      method: 'POST', body: JSON.stringify({ code, codeVerifier } satisfies ExternalSignInRequest), timeoutMs: 30_000,
    })
  },
  linkExternal(ticket: string, password: string): Promise<AuthResult> {
    return request('/auth/external/link', {
      method: 'POST', body: JSON.stringify({ ticket, password } satisfies LinkExternalLoginCommand), handleUnauthorized: false,
    })
  },
  unlinkExternal(provider: string): Promise<void> {
    return request(`/auth/external/${provider.toLowerCase()}`, { method: 'DELETE' })
  },
  signInMethods(signal?: AbortSignal): Promise<SignInMethods> {
    return request('/auth/sign-in-methods', { signal })
  },
  getCurrentAccount(signal?: AbortSignal): Promise<AccountCapabilities> {
    return request('/auth/me', { signal })
  },
  changePassword(payload: ChangePasswordRequest): Promise<void> {
    return request('/auth/change-password', { method: 'POST', body: JSON.stringify(payload) })
  },
  forgotPassword(email: string): Promise<{ message: string }> {
    return request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email } satisfies ForgotPasswordRequest) })
  },
  resetPassword(token: string, newPassword: string): Promise<void> {
    return request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, newPassword } satisfies ResetPasswordCommand) })
  },
}
