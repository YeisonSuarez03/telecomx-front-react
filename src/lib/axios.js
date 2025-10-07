import axios from 'axios'

const baseURL = import.meta.env.VITE_API_GATEWAY_URL || process.env.VITE_API_GATEWAY_URL || ''

const instance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// request interceptor could add auth token from cookie if present
instance.interceptors.request.use((config) => {
  try {
    const match = document.cookie.split('; ').find(row => row.startsWith('authorizer='))
    if (match) {
      const token = decodeURIComponent(match.split('=').slice(1).join('='))
      if (token) config.headers = { ...config.headers, Authorization: `Bearer ${token}` }
    }
  } catch (err) {
    // ignore
  }
  return config
})

export default instance
