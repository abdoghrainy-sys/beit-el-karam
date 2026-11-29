/**
 * API Client for Beit El Karam (بيت الكرم)
 * Reads base URL from import.meta.env.VITE_API_URL
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Universal request wrapper with error handling and JWT injection
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('beit_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data.message || `خطأ في الاتصال بالسيرفر (${response.status})`;
      const error = new Error(errorMsg);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('تعذر الاتصال بخادم بيت الكرم، يرجى التأكد من تشغيل السيرفر.');
    }
    throw error;
  }
}

export const api = {
  // Authentication
  auth: {
    register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    getMe: () => request('/auth/me')
  },

  // Categories
  categories: {
    getAll: () => request('/categories'),
    getById: (id) => request(`/categories/${id}`)
  },

  // Menu Items
  menu: {
    getAll: (params = {}) => {
      const query = new URLSearchParams();
      if (params.category_id) query.append('category_id', params.category_id);
      if (params.is_available !== undefined) query.append('is_available', params.is_available);
      if (params.search) query.append('search', params.search);
      const queryString = query.toString() ? `?${query.toString()}` : '';
      return request(`/menu${queryString}`);
    },
    getById: (id) => request(`/menu/${id}`),
    create: (dishData) => request('/menu', { method: 'POST', body: JSON.stringify(dishData) }),
    update: (id, dishData) => request(`/menu/${id}`, { method: 'PUT', body: JSON.stringify(dishData) }),
    delete: (id) => request(`/menu/${id}`, { method: 'DELETE' })
  },

  // Orders
  orders: {
    create: (orderData) => request('/orders', { method: 'POST', body: JSON.stringify(orderData) }),
    getAll: (status) => request(`/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`),
    getById: (id) => request(`/orders/${id}`),
    updateStatus: (id, status) => request(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
  },

  // Reservations
  reservations: {
    create: (reservationData) => request('/reservations', { method: 'POST', body: JSON.stringify(reservationData) }),
    getAll: (params = {}) => {
      const query = new URLSearchParams();
      if (params.date) query.append('date', params.date);
      if (params.status) query.append('status', params.status);
      const queryString = query.toString() ? `?${query.toString()}` : '';
      return request(`/reservations${queryString}`);
    },
    updateStatus: (id, status) => request(`/reservations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
  }
};
