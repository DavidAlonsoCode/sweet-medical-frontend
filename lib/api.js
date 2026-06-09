import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
})

// interceptor para cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    // Si el token existe, lo metemos en las cabeceras con el formato
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
},
    (error) => {
    return Promise.reject(error);
  }
);

// interceptor para manejar errores globales
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      // desloguear al user
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      // forzamos un reload para que se actualice la UI
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api