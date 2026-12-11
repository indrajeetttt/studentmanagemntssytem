import { AUTH_ENDPOINTS, USE_BACKEND_API } from './config.js'
import { ApiError, request } from './apiClient.js'
import { localAuth } from './localAuth.js'

export class AuthError extends Error {
  constructor(message, code = 'AUTH_ERROR') { super(message); this.name = 'AuthError'; this.code = code }
}

const normalizeEmail = email => email.trim().toLowerCase()

function normalizeUser(result) {
  const user = result?.user || result?.account || result
  if (!user || typeof user !== 'object' || !user.email) {
    throw new AuthError('The authentication server returned an invalid account response.', 'INVALID_RESPONSE')
  }
  return { name: user.name || user.fullName || user.email, email: normalizeEmail(user.email) }
}

export const authService = {
  async register({ name, email, password }) {
    if (!USE_BACKEND_API) return localAuth.register({ name, email, password })
    const result = await request(AUTH_ENDPOINTS.register, { method: 'POST', body: { name: name.trim(), email: normalizeEmail(email), password } })
    return normalizeUser(result)
  },

  async login({ email, password }) {
    if (!USE_BACKEND_API) return localAuth.login({ email, password })
    const result = await request(AUTH_ENDPOINTS.login, { method: 'POST', body: { email: normalizeEmail(email), password } })
    return normalizeUser(result)
  },

  async getSession() {
    if (!USE_BACKEND_API) return localAuth.getSession()
    try { return normalizeUser(await request(AUTH_ENDPOINTS.session)) }
    catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
  },

  async logout() {
    if (!USE_BACKEND_API) return localAuth.logout()
    try { await request(AUTH_ENDPOINTS.logout, { method: 'POST' }) }
    catch (error) { if (error instanceof ApiError && error.status === 401) return; throw error }
  }
}
