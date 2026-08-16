import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 20000 })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('cb_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cb_token')
      localStorage.removeItem('cb_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

export const authApi = {
  login:    d => api.post('/auth/login', d),
  register: d => api.post('/auth/register', d),
}

export const eventsApi = {
  list:  p  => api.get('/events', { params: p }),
  get:   id => api.get(`/events/${id}`),
  shows: id => api.get(`/events/${id}/shows`),
}

export const showsApi = {
  seats: id => api.get(`/shows/${id}/seats`),
}

export const bookingsApi = {
  create: d  => api.post('/bookings', d),
  mine:   () => api.get('/bookings/my'),
  get:    id => api.get(`/bookings/${id}`),
  pay:   (id, result) => api.post(`/bookings/${id}/pay`, { simulateResult: result }),
  cancel: id => api.post(`/bookings/${id}/cancel`),
}

export const adminApi = {
  analytics:    ()        => api.get('/admin/analytics'),   // ← fixed path
  events:       ()        => api.get('/admin/events'),
  createEvent:  d         => api.post('/admin/events', d),
  updateEvent:  (id, d)   => api.put(`/admin/events/${id}`, d),
  deleteEvent:  id        => api.delete(`/admin/events/${id}`),
  publishEvent: id        => api.post(`/admin/events/${id}/publish`),
  cancelEvent:  id        => api.post(`/admin/events/${id}/cancel`),
  venues:       ()        => api.get('/admin/venues'),
  createVenue:  d         => api.post('/admin/venues', d),
  updateVenue:  (id, d)   => api.put(`/admin/venues/${id}`, d),
  deleteVenue:  id        => api.delete(`/admin/venues/${id}`),
  shows:        ()        => api.get('/admin/shows'),
  createShow:   d         => api.post('/admin/shows', d),
  deleteShow:   id        => api.delete(`/admin/shows/${id}`),
}
