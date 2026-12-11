export const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '')
export const USE_BACKEND_API = Boolean(API_BASE_URL)
export const API_TIMEOUT_MS = Number(import.meta.env?.VITE_API_TIMEOUT_MS || 10000)

export const API_ENDPOINTS = {
  Departments: '/departments',
  Students: '/students',
  Faculty: '/faculty',
  Courses: '/courses',
  Subjects: '/subjects',
  Classrooms: '/classrooms',
  Enrollments: '/enrollments',
  Fees: '/fees',
  Examinations: '/examinations',
  Results: '/results',
  Library: '/library',
  Attendance: '/attendance',
  Assignments: '/assignments',
  Hostel: '/hostels'
}

export const AUTH_ENDPOINTS = {
  register: '/auth/register',
  login: '/auth/login',
  session: '/auth/me',
  logout: '/auth/logout'
}
