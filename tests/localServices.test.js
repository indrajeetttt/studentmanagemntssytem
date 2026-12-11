import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { authService } from '../src/api/authService.js'
import { dataService } from '../src/api/dataService.js'

const originalIndexedDB = globalThis.indexedDB
const originalFetch = globalThis.fetch
const originalLocalStorage = globalThis.localStorage
const stores = new Map()
const localStorageValues = new Map()

function makeRequest(transaction, action) {
  const request = {}
  queueMicrotask(() => {
    try {
      request.result = action()
      request.onsuccess?.()
      queueMicrotask(() => transaction.oncomplete?.())
    } catch (error) {
      request.error = error
      request.onerror?.()
      transaction.error = error
      transaction.onerror?.()
      transaction.onabort?.()
    }
  })
  return request
}

function objectStore(name, transaction) {
  const rows = stores.get(name)
  const keyField = { accounts: 'email', records: 'key', sessions: 'id', meta: 'id' }[name]
  return {
    get: key => makeRequest(transaction, () => rows.get(key)),
    getAll: () => makeRequest(transaction, () => [...rows.values()]),
    add: value => makeRequest(transaction, () => {
      const key = value[keyField]
      if (rows.has(key)) throw new DOMException('A record already exists.', 'ConstraintError')
      rows.set(key, structuredClone(value))
      return key
    }),
    put: value => makeRequest(transaction, () => {
      const key = value[keyField]
      rows.set(key, structuredClone(value))
      return key
    }),
    delete: key => makeRequest(transaction, () => rows.delete(key))
  }
}

const database = {
  objectStoreNames: { contains: name => stores.has(name) },
  createObjectStore(name) { stores.set(name, new Map()) },
  transaction(name) {
    const transaction = {}
    transaction.objectStore = storeName => objectStore(storeName || name, transaction)
    return transaction
  },
  close() {}
}

before(async () => {
  stores.set('records', new Map([['Students:1001', { key: 'Students:1001', module: 'Students', value: { student_id: 1001, name: 'Keep existing record' } }]]))
  globalThis.indexedDB = {
    open() {
      const request = {}
      queueMicrotask(() => {
        request.result = database
        request.onupgradeneeded?.()
        request.onsuccess?.()
      })
      return request
    }
  }
  globalThis.localStorage = {
    getItem: key => localStorageValues.has(key) ? localStorageValues.get(key) : null,
    setItem: (key, value) => localStorageValues.set(key, String(value)),
    removeItem: key => localStorageValues.delete(key)
  }
  const legacySalt = 'legacy-salt'
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('legacy password'), 'PBKDF2', false, ['deriveBits'])
  const hashBits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(legacySalt), iterations: 120000 }, key, 256)
  const legacyHash = Array.from(new Uint8Array(hashBits), byte => byte.toString(16).padStart(2, '0')).join('')
  localStorageValues.set('campusflow_sms_mock_v1', JSON.stringify({ Students: [{ student_id: 1001, name: 'Would overwrite' }, { student_id: 1002, name: 'Migrated record' }] }))
  localStorageValues.set('campusflow_demo_accounts_v1', JSON.stringify([{ name: 'Legacy Account', email: 'legacy@example.edu', salt: legacySalt, passwordHash: legacyHash }]))
  localStorageValues.set('campusflow_demo_session_v1', JSON.stringify({ email: 'legacy@example.edu' }))
  globalThis.fetch = async () => { throw new Error('Standalone mode must not issue network requests.') }
})

after(() => {
  globalThis.indexedDB = originalIndexedDB
  globalThis.fetch = originalFetch
  globalThis.localStorage = originalLocalStorage
})

test('local registration hashes passwords, blocks duplicates, authenticates and persists the session', async () => {
  const user = await authService.register({ name: 'Riya Patel', email: 'RIYA@example.edu', password: 'correct horse battery staple' })
  assert.deepEqual(user, { name: 'Riya Patel', email: 'riya@example.edu' })
  const account = stores.get('accounts').get('riya@example.edu')
  assert.equal('password' in account, false)
  assert.notEqual(account.passwordHash, 'correct horse battery staple')
  assert.equal((await authService.getSession()).email, 'legacy@example.edu')
  assert.deepEqual(await authService.login({ email: 'legacy@example.edu', password: 'legacy password' }), { name: 'Legacy Account', email: 'legacy@example.edu' })
  await assert.rejects(authService.register({ name: 'Another Name', email: 'riya@example.edu', password: 'another password' }), /already exists/)
  assert.deepEqual(await authService.login({ email: 'riya@example.edu', password: 'correct horse battery staple' }), user)
  assert.deepEqual(await authService.getSession(), user)
  await assert.rejects(authService.login({ email: 'riya@example.edu', password: 'incorrect password' }), /incorrect/)
  await authService.logout()
  assert.equal(await authService.getSession(), null)
  assert.deepEqual(await dataService.list('Students'), [
    { student_id: 1001, name: 'Keep existing record' }, { student_id: 1002, name: 'Migrated record' }
  ])
  assert.equal(localStorageValues.has('campusflow_sms_mock_v1'), false)
  assert.equal(localStorageValues.has('campusflow_demo_accounts_v1'), false)
  assert.equal(localStorageValues.has('campusflow_demo_session_v1'), false)
})

test('local management records support create, read, update, delete and reload', async () => {
  const student = { student_id: '2001', name: 'Asha Rao', email: 'asha@example.edu' }
  await dataService.create('Students', student)
  assert.deepEqual(await dataService.list('Students'), [
    { student_id: 1001, name: 'Keep existing record' }, { student_id: 1002, name: 'Migrated record' }, student
  ])
  const reloaded = await dataService.loadAll()
  assert.deepEqual(reloaded.Students, [
    { student_id: 1001, name: 'Keep existing record' }, { student_id: 1002, name: 'Migrated record' }, student
  ])
  await dataService.update('Students', student.student_id, { ...student, name: 'Asha R.' })
  assert.equal((await dataService.list('Students')).find(row => String(row.student_id) === student.student_id).name, 'Asha R.')
  await dataService.remove('Students', student.student_id)
  assert.deepEqual(await dataService.list('Students'), [
    { student_id: 1001, name: 'Keep existing record' }, { student_id: 1002, name: 'Migrated record' }
  ])
})

test('standalone services do not call an unavailable backend', async () => {
  assert.deepEqual(await dataService.loadAll().then(result => result.Faculty), [])
  assert.equal(await authService.getSession(), null)
})
