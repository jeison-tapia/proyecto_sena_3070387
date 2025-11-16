import axios from 'axios';

// Configuración base de Axios
const API_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token a todas las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token expirado, inválido o usuario desactivado
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================
// SERVICIOS DE AUTENTICACIÓN
// ============================================

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  getToken: () => {
    return localStorage.getItem('token');
  },
};

// ============================================
// SERVICIOS DE CATEGORÍAS
// ============================================

export const categoriesService = {
  // Obtener todas las categorías (con filtros opcionales)
  getAll: async (params = {}) => {
    const response = await api.get('/categorias', { params });
    return response.data;
  },

  // Obtener una categoría por ID
  getById: async (id) => {
    const response = await api.get(`/categorias/${id}`);
    return response.data;
  },

  // Crear una nueva categoría
  create: async (categoryData) => {
    const response = await api.post('/categorias', categoryData);
    return response.data;
  },

  // Activar/Desactivar categoría
  toggle: async (id) => {
    const response = await api.patch(`/categorias/${id}/toggle`);
    return response.data;
  },

  // Actualizar una categoría
  update: async (id, categoryData) => {
    const response = await api.put(`/categorias/${id}`, categoryData);
    return response.data;
  },

  // Eliminar una categoría (soft delete por defecto, hard delete si permanent=true)
  delete: async (id, permanent = false) => {
    const params = permanent ? { permanent: 'true' } : {};
    const response = await api.delete(`/categorias/${id}`, { params });
    return response.data;
  },
};

// ============================================
// SERVICIOS DE PRODUCTOS
// ============================================

export const productsService = {
  getAll: async (params = {}) => {
    const response = await api.get('/productos', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/productos/${id}`);
    return response.data;
  },

  search: async (query, limit = 10) => {
    const response = await api.get('/productos/search', {
      params: { q: query, limit }
    });
    return response.data;
  },

  create: async (productData) => {
    const response = await api.post('/productos', productData);
    return response.data;
  },

  update: async (id, productData) => {
    const response = await api.put(`/productos/${id}`, productData);
    return response.data;
  },

  delete: async (id, permanent = false) => {
    const params = permanent ? { permanent: 'true' } : {};
    const response = await api.delete(`/productos/${id}`, { params });
    return response.data;
  },

  toggle: async (id) => {
    const response = await api.patch(`/productos/${id}/toggle`);
    return response.data;
  },

  updateStock: async (id, cantidad) => {
    const response = await api.patch(`/productos/${id}/stock`, { cantidad });
    return response.data;
  },
};

// ============================================
// SERVICIOS DE USUARIOS (para futuro uso)
// ============================================

export const usersService = {
  getAll: async () => {
    const response = await api.get('/usuarios');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
  },

  create: async (userData) => {
    const response = await api.post('/usuarios', userData);
    return response.data;
  },

  update: async (id, userData) => {
    const response = await api.put(`/usuarios/${id}`, userData);
    return response.data;
  },

  delete: async (id, permanent = false) => {
    const params = permanent ? { permanent: 'true' } : {};
    const response = await api.delete(`/usuarios/${id}`, { params });
    return response.data;
  },

  toggle: async (id) => {
    const response = await api.patch(`/usuarios/${id}/toggle`);
    return response.data;
  },
};

export default api;