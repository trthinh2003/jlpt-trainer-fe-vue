import type { SignInMethodsResponse, SignInProvider } from '@/shared/api/schema'
import type { Narrow } from '@/shared/types/api'

export type {
  AccountCapabilities, AuthResult, ChangePasswordCommand as ChangePasswordRequest, ExternalLinkOffer, ExternalSignInResult,
  LoginCommand as LoginRequest, RegisterCommand as RegisterRequest,
} from '@/shared/api/schema'

export type ProviderName = keyof typeof SignInProvider
export type SignInMethods = Narrow<SignInMethodsResponse, { providers: ProviderName[] }>
