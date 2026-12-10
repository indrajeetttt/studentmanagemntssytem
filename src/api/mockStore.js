import { modules } from '../data/modules'

const STORAGE_KEY = 'campusflow_sms_mock_v1'
const clone = value => JSON.parse(JSON.stringify(value))

function initialData() {
  return Object.fromEntries(Object.entries(modules)
    .filter(([name]) => name !== 'Dashboard')
    .map(([name, config]) => [name, clone(config.rows || [])]))
}

export function loadStore() {
  if (import.meta.env.VITE_ENABLE_SEED_DATA === 'false') return initialDataEmpty()
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : initialData()
  } catch {
    return initialData()
  }
}

function initialDataEmpty() {
  return Object.fromEntries(Object.keys(modules).filter(name => name !== 'Dashboard').map(name => [name, []]))
}

export function saveStore(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function resetStore() {
  const fresh = initialData()
  saveStore(fresh)
  return fresh
}
