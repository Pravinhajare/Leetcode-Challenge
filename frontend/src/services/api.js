import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api' })

api.interceptors.response.use(
  res => res.data,
  err => { return Promise.reject(err.response ? err.response.data : err) }
)

export default api
