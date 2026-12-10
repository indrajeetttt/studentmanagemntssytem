import test, { beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { demoAuthService } from '../src/api/demoAuth.js'

class MemoryStorage {
  values = new Map()
  getItem(key) { return this.values.get(key) ?? null }
  setItem(key, value) { this.values.set(key, String(value)) }
  removeItem(key) { this.values.delete(key) }
}

beforeEach(() => {
  globalThis.localStorage = new MemoryStorage()
})

test('demo registration rejects duplicate email and never stores a raw password', async () => {
  const id = crypto.randomUUID()
  const email = `campusflow-${id}@example.test`
  const password = `Test-${id}-Password`
  const created = await demoAuthService.register({ name: 'Demo User', email, password })

  assert.equal(created.email, email)
  assert.equal(created.demo, true)
  const stored = JSON.parse(localStorage.getItem('campusflow_demo_accounts_v1'))
  assert.equal(stored.length, 1)
  assert.equal(stored[0].password, undefined)
  assert.notEqual(stored[0].passwordHash, password)

  await assert.rejects(
    demoAuthService.register({ name: 'Another User', email: email.toUpperCase(), password }),
    error => error.code === 'EMAIL_EXISTS'
  )
})

test('demo login validates password, restores after refresh, and logout clears session', async () => {
  const id = crypto.randomUUID()
  const credentials = { name: 'Campus User', email: `user-${id}@example.test`, password: `Pass-${id}-Phrase` }
  await demoAuthService.register(credentials)
  await assert.rejects(
    demoAuthService.login({ email: credentials.email, password: 'wrong-password' }),
    error => error.code === 'INVALID_CREDENTIALS'
  )

  const user = await demoAuthService.login({ email: credentials.email.toUpperCase(), password: credentials.password })
  assert.equal(user.email, credentials.email)
  assert.equal((await demoAuthService.getSession()).email, credentials.email)

  // A new service call reads the persisted session, matching a browser page refresh.
  assert.equal((await demoAuthService.getSession()).name, 'Campus User')
  await demoAuthService.logout()
  assert.equal(await demoAuthService.getSession(), null)
})
