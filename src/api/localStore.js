import { modules } from '../data/modules.js'

const DATABASE_NAME = 'campusflow-workspace'
const DATABASE_VERSION = 2
let databasePromise
let migrationPromise

const LEGACY_RECORDS_KEY = 'campusflow_sms_mock_v1'
const LEGACY_ACCOUNTS_KEY = 'campusflow_demo_accounts_v1'
const LEGACY_SESSION_KEY = 'campusflow_demo_session_v1'

function openDatabase() {
  if (!globalThis.indexedDB) return Promise.reject(new Error('This browser does not support IndexedDB. Use a current browser to save workspace data.'))
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const opening = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
      opening.onupgradeneeded = () => {
        const database = opening.result
        if (!database.objectStoreNames.contains('accounts')) database.createObjectStore('accounts', { keyPath: 'email' })
        if (!database.objectStoreNames.contains('records')) database.createObjectStore('records', { keyPath: 'key' })
        if (!database.objectStoreNames.contains('sessions')) database.createObjectStore('sessions', { keyPath: 'id' })
        if (!database.objectStoreNames.contains('meta')) database.createObjectStore('meta', { keyPath: 'id' })
      }
      opening.onsuccess = () => {
        const database = opening.result
        database.onversionchange = () => database.close()
        resolve(database)
      }
      opening.onerror = () => reject(opening.error || new Error('Could not open local workspace storage.'))
      opening.onblocked = () => reject(new Error('Local workspace storage is busy in another tab. Close older CampusFlow tabs and try again.'))
    }).catch(error => {
      databasePromise = undefined
      throw error
    })
  }
  return databasePromise
}

async function runRaw(storeName, mode, operation) {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, mode)
    const store = transaction.objectStore(storeName)
    let result
    let operationError
    try {
      const request = operation(store)
      request.onsuccess = () => { result = request.result }
      request.onerror = () => { operationError = request.error }
    } catch (error) {
      operationError = error
      transaction.abort()
    }
    transaction.oncomplete = () => resolve(result)
    transaction.onerror = () => reject(operationError || transaction.error || new Error('Local workspace storage request failed.'))
    transaction.onabort = () => reject(operationError || transaction.error || new Error('Local workspace storage request was cancelled.'))
  })
}

function readLegacy(key) {
  try {
    const raw = globalThis.localStorage?.getItem(key)
    return raw === null || raw === undefined ? { exists: false, value: null } : { exists: true, value: JSON.parse(raw) }
  } catch {
    return { exists: true, value: null, invalid: true }
  }
}

async function addWithoutReplacing(storeName, value, key) {
  if (await runRaw(storeName, 'readonly', store => store.get(key))) return
  try { await runRaw(storeName, 'readwrite', store => store.add(value)) }
  catch (error) { if (error?.name !== 'ConstraintError') throw error }
}

function legacyAccount(account) {
  if (!account || typeof account.email !== 'string' || typeof account.name !== 'string' || typeof account.salt !== 'string' || typeof account.passwordHash !== 'string') return null
  const hexBytes = value => {
    if (!/^(?:[\da-f]{2})+$/i.test(value)) return null
    return value.match(/.{2}/g).map(byte => Number.parseInt(byte, 16))
  }
  const hash = hexBytes(account.passwordHash)
  if (!hash) return null
  return {
    name: account.name, email: account.email.trim().toLowerCase(), salt: Array.from(new TextEncoder().encode(account.salt)),
    passwordHash: hash, iterations: 120000, createdAt: account.createdAt || new Date().toISOString()
  }
}

async function migrateLegacyData() {
  if (!migrationPromise) {
    migrationPromise = (async () => {
      const marker = await runRaw('meta', 'readonly', store => store.get('legacy-browser-data-v1'))
      if (marker) return
      const records = readLegacy(LEGACY_RECORDS_KEY)
      const accounts = readLegacy(LEGACY_ACCOUNTS_KEY)
      const session = readLegacy(LEGACY_SESSION_KEY)

      if (records.exists && (!records.value || typeof records.value !== 'object' || Array.isArray(records.value))) records.invalid = true
      if (accounts.exists && !Array.isArray(accounts.value)) accounts.invalid = true
      if (session.exists && (!session.value || typeof session.value !== 'object' || typeof session.value.email !== 'string')) session.invalid = true

      if (records.exists && records.value && typeof records.value === 'object' && !Array.isArray(records.value)) {
        for (const [name, config] of Object.entries(modules)) {
          const idKey = config.fields?.[0]?.[0]
          const rows = records.value[name]
          if (!idKey || rows === undefined) continue
          if (!Array.isArray(rows)) { records.invalid = true; continue }
          for (const value of rows) {
            if (!value || typeof value !== 'object' || value[idKey] === undefined || value[idKey] === null || value[idKey] === '') {
              records.invalid = true
              continue
            }
            const key = `${name}:${value[idKey]}`
            await addWithoutReplacing('records', { key, module: name, value }, key)
          }
        }
      }

      if (accounts.exists && Array.isArray(accounts.value)) {
        for (const oldAccount of accounts.value) {
          const account = legacyAccount(oldAccount)
          if (!account) { accounts.invalid = true; continue }
          await addWithoutReplacing('accounts', account, account.email)
        }
      }

      if (session.value?.email && !session.invalid) {
        const email = String(session.value.email).trim().toLowerCase()
        if (await runRaw('accounts', 'readonly', store => store.get(email))) {
          await runRaw('sessions', 'readwrite', store => store.put({ id: 'active', email }))
        }
      }

      await runRaw('meta', 'readwrite', store => store.put({ id: 'legacy-browser-data-v1', migratedAt: new Date().toISOString() }))
      if (!records.invalid && !accounts.invalid && !session.invalid) {
        try {
          globalThis.localStorage?.removeItem(LEGACY_RECORDS_KEY)
          globalThis.localStorage?.removeItem(LEGACY_ACCOUNTS_KEY)
          globalThis.localStorage?.removeItem(LEGACY_SESSION_KEY)
        } catch { /* Keep legacy source data if the browser prevents removal. */ }
      }
    })().catch(error => {
      migrationPromise = undefined
      throw error
    })
  }
  return migrationPromise
}

async function run(storeName, mode, operation) {
  if (storeName !== 'meta') await migrateLegacyData()
  return runRaw(storeName, mode, operation)
}

export const localStore = {
  get(store, key) { return run(store, 'readonly', objectStore => objectStore.get(key)) },
  getAll(store) { return run(store, 'readonly', objectStore => objectStore.getAll()) },
  add(store, value) { return run(store, 'readwrite', objectStore => objectStore.add(value)) },
  put(store, value) { return run(store, 'readwrite', objectStore => objectStore.put(value)) },
  delete(store, key) { return run(store, 'readwrite', objectStore => objectStore.delete(key)) }
}
