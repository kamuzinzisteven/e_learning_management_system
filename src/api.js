const API_BASE = (import.meta.env.VITE_API_BASE || 'http://localhost/learnhub-v2/backend/api').replace(/\/$/, '')

export function getToken() {
  return localStorage.getItem('learnhub_token') || ''
}

export async function apiRequest(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  } catch {
    throw new Error('Cannot connect to LearnHub API. Start Apache and MySQL in XAMPP.')
  }
  const result = await response.json().catch(() => ({}))
  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Request failed (${response.status})`)
  }
  return result
}
