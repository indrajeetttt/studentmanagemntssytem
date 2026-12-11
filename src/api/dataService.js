import { API_ENDPOINTS, USE_BACKEND_API } from './config.js'
import { ApiError, request } from './apiClient.js'
import { modules } from '../data/modules.js'
import { localStore } from './localStore.js'

const collectionPath = name => {
  const path = API_ENDPOINTS[name]
  if (!path || name === 'Dashboard') throw new ApiError(`No backend endpoint is configured for ${name}.`, 404)
  return path
}

export const dataService = {
  async list(name) {
    if (!USE_BACKEND_API) {
      const stored = await localStore.getAll('records')
      return stored.filter(entry => entry.module === name).map(entry => entry.value)
    }
    const result = await request(collectionPath(name))
    if (!Array.isArray(result)) throw new ApiError(`The server returned an invalid ${name.toLowerCase()} collection.`, 502)
    return result
  },

  async loadAll() {
    const names = Object.keys(modules).filter(name => name !== 'Dashboard')
    if (!USE_BACKEND_API) {
      const stored = await localStore.getAll('records')
      return Object.fromEntries(names.map(name => [name, stored.filter(entry => entry.module === name).map(entry => entry.value)]))
    }
    const entries = await Promise.all(names.map(async name => [name, await this.list(name)]))
    return Object.fromEntries(entries)
  },

  create(name, record) {
    if (!USE_BACKEND_API) {
      const idKey = modules[name]?.fields?.[0]?.[0]
      if (!idKey || record[idKey] === undefined || record[idKey] === '') return Promise.reject(new ApiError(`Enter a valid ${idKey || 'record'} to save this record.`))
      const value = { ...record }
      return localStore.add('records', { key: `${name}:${value[idKey]}`, module: name, value }).then(() => value).catch(error => {
        if (error?.name === 'ConstraintError') throw new ApiError(`A ${name.toLowerCase()} record with this ID already exists.`)
        throw error
      })
    }
    return request(collectionPath(name), { method: 'POST', body: record })
  },

  update(name, id, record) {
    if (!USE_BACKEND_API) {
      const idKey = modules[name]?.fields?.[0]?.[0]
      const value = idKey ? { ...record, [idKey]: id } : { ...record }
      return localStore.put('records', { key: `${name}:${id}`, module: name, value }).then(() => value)
    }
    return request(`${collectionPath(name)}/${encodeURIComponent(id)}`, { method: 'PUT', body: record })
  },

  remove(name, id) {
    if (!USE_BACKEND_API) return localStore.delete('records', `${name}:${id}`)
    return request(`${collectionPath(name)}/${encodeURIComponent(id)}`, { method: 'DELETE' })
  }
}
