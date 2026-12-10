// Browser-safe configuration. Never put private credentials in VITE_ variables.
export const API_CONFIG = {
  useSeedData: import.meta.env.VITE_ENABLE_SEED_DATA !== 'false',
  baseUrl: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, ''),
  timeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS || 10000)
}

export const API_MODE = API_CONFIG.useSeedData ? 'seed' : 'backend'

export const AUTH_ENDPOINTS = {
  register: '/auth/register',
  login: '/auth/login',
  session: '/auth/me',
  logout: '/auth/logout'
}

export const ENDPOINTS = {
  departments:'/departments', students:'/students', faculty:'/faculty', courses:'/courses',
  subjects:'/subjects', classrooms:'/classrooms', enrollments:'/enrollments', fees:'/fees',
  examinations:'/examinations', results:'/results', library:'/library',
  attendance:'/attendance', assignments:'/assignments', hostels:'/hostels'
}
