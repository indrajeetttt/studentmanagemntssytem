import { API_BASE_URL, API_TIMEOUT_MS, AUTH_ENDPOINTS } from './config.js'

export class ApiError extends Error {
  constructor(message, status = 0) { super(message); this.name = 'ApiError'; this.status = status }
}

export async function request(path, { method = 'GET', body, token, signal, credentials = 'include' } = {}) {
  const controller = new AbortController()
  const timer = globalThis.setTimeout(() => controller.abort(), API_TIMEOUT_MS)
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method, signal: signal || controller.signal,
      credentials,
      headers: { ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body == null ? undefined : body instanceof FormData ? body : JSON.stringify(body)
    })
    if (response.status === 401 && path !== AUTH_ENDPOINTS.login) {
      if (!path.startsWith('/auth/')) globalThis.dispatchEvent?.(new Event('campusflow:session-expired'))
      throw new ApiError('Your session has expired. Sign in again.', 401)
    }
    if (!response.ok) {
      let message = `Request failed (${response.status}). Please try again.`
      try { const details = await response.json(); message = details?.message || details?.error || message } catch { /* Use the status-based message. */ }
      throw new ApiError(message, response.status)
    }
    if (response.status === 204) return null
    const result = await response.json()
    return result?.data ?? result
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error.name === 'AbortError') throw new ApiError('The server request timed out. Please try again.')
    if (error instanceof TypeError) throw new ApiError('Unable to connect to the server. Please try again.')
    throw new ApiError('An unexpected network error occurred.')
  } finally { globalThis.clearTimeout(timer) }
}
