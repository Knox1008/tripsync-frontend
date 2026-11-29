const API_BASE_URL = (
    import.meta.env.VITE_BACKEND_URL || 'https://tripsync-7g6b.onrender.com'
).replace(/\/+$/, '')

export const getToken = () => localStorage.getItem('tripsync_token')

export const setToken = (token) => {
  if (token) localStorage.setItem('tripsync_token', token)
}

export const clearSession = () => {
  localStorage.removeItem('tripsync_token')
  localStorage.removeItem('tripsync_user')
}

export async function apiRequest(path, options = {}) {
  const token = getToken()
  const headers = { ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  const url = path.startsWith('http')
      ? path
      : `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`

  const response = await fetch(url, {
    ...options,
    headers,
  })

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    const message =
        data?.message ||
        data?.error ||
        data?.detail ||
        data?.title ||
        (typeof data === 'string' ? data : '') ||
        `Request failed (${response.status})`
    throw new Error(message)
  }

  return data
}