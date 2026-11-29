const rawBackendUrl =
    import.meta.env.VITE_BACKEND_URL ||
    (import.meta.env.PROD ? 'https://tripsync-7g6b.onrender.com' : '')

export const API_BASE_URL = rawBackendUrl.trim().replace(/\/+$/, '')

export const buildApiUrl = (path) => {
  if (!path) return API_BASE_URL
  if (/^https?:\/\//i.test(path)) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath
}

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

  if (token && !headers.Authorization && !headers.authorization) {
    headers.Authorization = `Bearer ${token}`
  }

  if (
      options.body &&
      !(options.body instanceof FormData) &&
      !headers['Content-Type'] &&
      !headers['content-type']
  ) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(buildApiUrl(path), {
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