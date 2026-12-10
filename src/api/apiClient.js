import { API_CONFIG } from './config'

export class ApiError extends Error {
  constructor(message, status = 0) { super(message); this.name = 'ApiError'; this.status = status }
}

export async function request(path, { method = 'GET', body, token, signal } = {}) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), API_CONFIG.timeoutMs)
  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      method, signal: signal || controller.signal,
      headers: { ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body == null ? undefined : body instanceof FormData ? body : JSON.stringify(body)
    })
    if (response.status === 401) throw new ApiError('Your session has expired. Sign in again.', 401)
    if (!response.ok) throw new ApiError(`Request failed (${response.status}). Please try again.`, response.status)
    if (response.status === 204) return null
    const result = await response.json()
    return result?.data ?? result
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error.name === 'AbortError') throw new ApiError('The server took too long to respond. Please try again.')
    if (error instanceof TypeError) throw new ApiError('Could not reach the backend. Check its URL, network, and CORS settings.')
    throw new ApiError('An unexpected network error occurred.')
  } finally { window.clearTimeout(timer) }
}
