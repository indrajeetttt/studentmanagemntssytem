const ACCOUNTS_KEY = 'campusflow_demo_accounts_v1'
const SESSION_KEY = 'campusflow_demo_session_v1'

export class AuthError extends Error {
  constructor(message, code = 'AUTH_ERROR') { super(message); this.name = 'AuthError'; this.code = code }
}

const normalizeEmail = email => email.trim().toLowerCase()
const safeUser = account => ({ name: account.name, email: account.email, demo: true })

function readAccounts() {
  try {
    const value = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]')
    if (!Array.isArray(value)) throw new Error('Invalid account data')
    return value
  } catch {
    throw new AuthError('The demo account store could not be read. Clear this site storage and try again.', 'STORAGE_READ')
  }
}

function saveAccounts(accounts) {
  try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)) }
  catch { throw new AuthError('The demo account could not be saved. Check browser storage availability.', 'STORAGE_WRITE') }
}

async function derivePassword(password, salt) {
  if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues) {
    throw new AuthError('Password hashing is unavailable in this browser. Use HTTPS or localhost.', 'CRYPTO_UNAVAILABLE')
  }
  const saltValue = salt || Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('')
  const key = await globalThis.crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await globalThis.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(saltValue), iterations: 120000, hash: 'SHA-256' }, key, 256)
  const hash = Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('')
  return { salt: saltValue, passwordHash: hash }
}

export const demoAuthService = {
  async register({ name, email, password }) {
    const normalizedEmail = normalizeEmail(email)
    const accounts = readAccounts()
    if (accounts.some(account => normalizeEmail(account.email) === normalizedEmail)) {
      throw new AuthError('An account with this email already exists. Sign in instead.', 'EMAIL_EXISTS')
    }
    const { salt, passwordHash } = await derivePassword(password)
    const account = { name: name.trim(), email: normalizedEmail, salt, passwordHash, createdAt: new Date().toISOString() }
    accounts.push(account)
    saveAccounts(accounts)
    return safeUser(account)
  },

  async login({ email, password }) {
    const normalizedEmail = normalizeEmail(email)
    const account = readAccounts().find(item => normalizeEmail(item.email) === normalizedEmail)
    if (!account) throw new AuthError('Email or password is incorrect.', 'INVALID_CREDENTIALS')
    const { passwordHash } = await derivePassword(password, account.salt)
    if (passwordHash !== account.passwordHash) throw new AuthError('Email or password is incorrect.', 'INVALID_CREDENTIALS')
    const user = safeUser(account)
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ email: normalizedEmail })) }
    catch { throw new AuthError('Sign in could not be saved in this browser. Check browser storage availability.', 'SESSION_WRITE') }
    return user
  },

  async getSession() {
    let session
    try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') }
    catch { session = null }
    if (!session?.email) return null
    const account = readAccounts().find(item => normalizeEmail(item.email) === normalizeEmail(session.email))
    if (!account) { this.clearSession(); return null }
    return safeUser(account)
  },

  async logout() { this.clearSession() },

  clearSession() {
    try { localStorage.removeItem(SESSION_KEY) }
    catch { throw new AuthError('Could not clear the demo session from browser storage.', 'SESSION_CLEAR') }
  }
}
