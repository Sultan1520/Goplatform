import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  me:       ()     => api.get('/auth/me'),
}

export const categoriesAPI = {
  getAll:  ()     => api.get('/categories'),
  create:  (data) => api.post('/categories', data),
}

export const productsAPI = {
  list:     (params) => api.get('/products', { params }),
  getById:  (id)     => api.get(`/products/${id}`),
  create:   (data)   => api.post('/products', data),
  update:   (id, data) => api.put(`/products/${id}`, data),
  remove:   (id)     => api.delete(`/products/${id}`),
}

export const cartAPI = {
  get:    ()             => api.get('/cart'),
  add:    (data)         => api.post('/cart', data),
  update: (id, data)     => api.put(`/cart/${id}`, data),
  remove: (id)           => api.delete(`/cart/${id}`),
}

export const ordersAPI = {
  create:   ()   => api.post('/orders'),
  getAll:   ()   => api.get('/orders'),
  getById:  (id) => api.get(`/orders/${id}`),
}

export default api
