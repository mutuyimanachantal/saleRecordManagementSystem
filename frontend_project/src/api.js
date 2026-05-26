const BASE = '/api';

let token = null;

export function setToken(t) { token = t; }

async function request(url, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${url}`, {
    headers,
    ...options
  });
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.removeItem('token');
      setToken(null);
      window.location.href = '/login';
    }
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const api = {
  setToken,
  auth: {
    login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    me: () => request('/auth/me')
  },
  customers: {
    list: (q) => request(`/customers${q ? `?q=${encodeURIComponent(q)}` : ''}`),
    get: (id) => request(`/customers/${id}`),
    create: (data) => request('/customers', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/customers/${id}`, { method: 'DELETE' })
  },
  products: {
    list: (q) => request(`/products${q ? `?q=${encodeURIComponent(q)}` : ''}`),
    get: (id) => request(`/products/${id}`),
    create: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/products/${id}`, { method: 'DELETE' })
  },
  sales: {
    list: () => request('/sales'),
    get: (id) => request(`/sales/${id}`),
    create: (data) => request('/sales', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id) => request(`/sales/${id}`, { method: 'DELETE' }),
    addData: () => request('/sales/add'),
    report: (start, end) => {
      let q = '';
      if (start || end) {
        q = '?';
        if (start) q += `start=${encodeURIComponent(start)}`;
        if (start && end) q += '&';
        if (end) q += `end=${encodeURIComponent(end)}`;
      }
      return request(`/sales/report${q}`);
    }
  }
};
