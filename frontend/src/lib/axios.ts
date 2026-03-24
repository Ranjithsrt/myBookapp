import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true
})

let refreshing = false
let waiting: Array<() => void> = []

const release = () => {
  waiting.forEach((fn) => fn())
  waiting = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error)
    }

    original._retry = true

    if (!refreshing) {
      refreshing = true
      try {
        await api.post('/api/auth/refresh-token')
        refreshing = false
        release()
      } catch (refreshError) {
        refreshing = false
        waiting = []
        return Promise.reject(refreshError)
      }
    }

    await new Promise<void>((resolve) => waiting.push(resolve))
    return api(original)
  }
)

export default api
