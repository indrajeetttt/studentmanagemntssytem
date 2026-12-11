import { localStore } from './localStore.js'

const ITERATIONS = 210000
const encoder = new TextEncoder()
const normalizeEmail = email => email.trim().toLowerCase()

function cryptoApi() {
  if (!globalThis.crypto?.subtle) throw new Error('Local sign-in requires a modern browser with Web Crypto enabled.')
  return globalThis.crypto
}

async function derivePassword(password, salt, iterations = ITERATIONS) {
  const crypto = cryptoApi()
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256)
  return Array.from(new Uint8Array(bits))
}

function safeEqual(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) difference |= left[index] ^ right[index]
  return difference === 0
}

function userFrom(account) {
  return { name: account.name, email: account.email }
}

export const localAuth = {
  async register({ name, email, password }) {
    const normalizedEmail = normalizeEmail(email)
    const crypto = cryptoApi()
    const salt = crypto.getRandomValues(new Uint8Array(16))
    const passwordHash = await derivePassword(password, salt)
    const account = {
      name: name.trim(), email: normalizedEmail, salt: Array.from(salt), passwordHash,
      iterations: ITERATIONS, createdAt: new Date().toISOString()
    }
    try {
      await localStore.add('accounts', account)
    } catch (error) {
      if (error?.name === 'ConstraintError') throw new Error('An account with this email already exists.')
      throw error
    }
    return userFrom(account)
  },

  async login({ email, password }) {
    const normalizedEmail = normalizeEmail(email)
    const account = await localStore.get('accounts', normalizedEmail)
    if (!account) throw new Error('Email or password is incorrect.')
    const calculated = await derivePassword(password, new Uint8Array(account.salt), account.iterations || ITERATIONS)
    if (!safeEqual(calculated, account.passwordHash)) throw new Error('Email or password is incorrect.')
    await localStore.put('sessions', { id: 'active', email: normalizedEmail })
    return userFrom(account)
  },

  async getSession() {
    const session = await localStore.get('sessions', 'active')
    if (!session) return null
    const account = await localStore.get('accounts', session.email)
    if (!account) {
      await localStore.delete('sessions', 'active')
      return null
    }
    return userFrom(account)
  },

  logout() {
    return localStore.delete('sessions', 'active')
  }
}
