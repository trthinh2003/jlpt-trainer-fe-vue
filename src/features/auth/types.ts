export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest extends LoginRequest {
  displayName: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface AuthResult {
  userId: string
  email: string
  displayName: string
  token: string
}

export interface ExternalLinkOffer {
  ticket: string
  email: string
}

export interface ExternalSignInResult {
  session: AuthResult | null
  link: ExternalLinkOffer | null
}

export interface SignInMethods {
  hasPassword: boolean
  providers: ('Google' | 'GitHub')[]
}

export interface AccountCapabilities {
  canManageCatalog: boolean
}
