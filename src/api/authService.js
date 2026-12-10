import { API_CONFIG, AUTH_ENDPOINTS } from './config'
import { ApiError, request } from './apiClient'
import { demoAuthService } from './demoAuth'

export class AuthError extends Error {
  constructor(message, code = 'AUTH_ERROR') { super(message); this.name = 'AuthError'; this.code = code }
}

const normalizeEmail = email => email.trim().toLowerCase()

function normalizeBackendUser(result) {
  const user = result?.user || result?.account || result
  if (!user || typeof user !== 'object' || !user.email) {
    throw new AuthError('The authentication server returned an invalid account response.', 'INVALID_RESPONSE')
  }
  return { name: user.name || user.fullName || user.email, email: normalizeEmail(user.email), demo: false }
}

export const authService = {
  async register(credentials) {
    if (API_CONFIG.useSeedData) return demoAuthService.register(credentials)
    const result = await request(AUTH_ENDPOINTS.register, { method: 'POST', body: { name: credentials.name.trim(), email: normalizeEmail(credentials.email), password: credentials.password } })
    return normalizeBackendUser(result)
  },

  async login(credentials) {
    if (API_CONFIG.useSeedData) return demoAuthService.login(credentials)
    const result = await request(AUTH_ENDPOINTS.login, { method: 'POST', body: { email: normalizeEmail(credentials.email), password: credentials.password } })
    return normalizeBackendUser(result)
  },

  async getSession() {
    if (API_CONFIG.useSeedData) return demoAuthService.getSession()
    try { return normalizeBackendUser(await request(AUTH_ENDPOINTS.session)) }
    catch (error) { if (error instanceof ApiError && error.status === 401) return null; throw error }
  },

  async logout() {
    if (API_CONFIG.useSeedData) return demoAuthService.logout()
    try { await request(AUTH_ENDPOINTS.logout, { method: 'POST' }) }
    catch (error) { if (error instanceof ApiError && error.status === 401) return; throw error }
  }
}
