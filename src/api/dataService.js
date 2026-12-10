import { API_CONFIG } from './config'
import { request } from './apiClient'
import { loadStore, saveStore } from './mockStore'
import { modules } from '../data/modules'

const pathFor = name => modules[name]?.endpoint
export const dataService = {
  async loadAll() {
    if (API_CONFIG.useSeedData) return loadStore()
    const names = Object.keys(modules).filter(name => name !== 'Dashboard')
    const entries = await Promise.all(names.map(async name => [name, await request(pathFor(name))]))
    return Object.fromEntries(entries.map(([name, rows]) => [name, Array.isArray(rows) ? rows : []]))
  },
  async create(name, record) {
    if (API_CONFIG.useSeedData) { const data = loadStore(); const next = { ...data, [name]: [...(data[name] || []), record] }; saveStore(next); return next }
    return request(pathFor(name), { method: 'POST', body: record })
  },
  async update(name, id, record, idKey) {
    if (API_CONFIG.useSeedData) { const data = loadStore(); const next = { ...data, [name]: (data[name] || []).map(row => String(row[idKey]) === String(id) ? record : row) }; saveStore(next); return next }
    return request(`${pathFor(name)}/${encodeURIComponent(id)}`, { method: 'PUT', body: record })
  },
  async remove(name, id, idKey) {
    if (API_CONFIG.useSeedData) { const data = loadStore(); const next = { ...data, [name]: (data[name] || []).filter(row => String(row[idKey]) !== String(id)) }; saveStore(next); return next }
    return request(`${pathFor(name)}/${encodeURIComponent(id)}`, { method: 'DELETE' })
  }
}
