const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
let refreshInFlight = null;

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function request(path, { token, method = 'GET', body, headers = {} } = {}) {
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const send = async (activeToken) => fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body !== undefined && !isFormData ? { 'Content-Type': 'application/json' } : {}),
        ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: isFormData ? body : JSON.stringify(body) } : {}),
    });
  let savedSession = null;
  try { savedSession = JSON.parse(localStorage.getItem('vf_session') || 'null'); } catch { /* no saved session */ }
  let activeToken = token && savedSession?.access && savedSession.access !== token ? savedSession.access : token;
  let response;
  try { response = await send(activeToken); }
  catch { throw new ApiError(`Can't reach the VyapaarFlow API at ${BASE}. Start the Django server and try again.`); }

  if (response.status === 401 && savedSession?.refresh) {
    try {
      if (!refreshInFlight) {
        refreshInFlight = fetch(`${BASE}/auth/refresh/`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh: savedSession.refresh }),
        }).then(async (result) => {
          const refreshed = result.headers.get('content-type')?.includes('application/json') ? await result.json() : null;
          if (!result.ok || !refreshed?.access) throw new Error('Session expired');
          const next = { ...savedSession, access: refreshed.access, refresh: refreshed.refresh || savedSession.refresh };
          localStorage.setItem('vf_session', JSON.stringify(next));
          return next.access;
        }).finally(() => { refreshInFlight = null; });
      }
      activeToken = await refreshInFlight;
      response = await send(activeToken);
    } catch { /* Preserve the original API response for the caller to handle. */ }
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;
  if (!response.ok) {
    const message = data?.detail || data?.error || Object.values(data || {}).flat().find((v) => typeof v === 'string') || `Request failed (${response.status}).`;
    throw new ApiError(message, response.status, data);
  }
  return data;
}

export const endpoints = {
  register: (body) => request('/auth/register/', { method: 'POST', body }),
  login: (username, password) => request('/auth/login/', { method: 'POST', body: { username, password } }),
  businesses: (token) => request('/businesses/', { token }),
  createBusiness: (token, body) => request('/businesses/', { token, method: 'POST', body }),
  products: (token) => request('/products/', { token }),
  customers: (token) => request('/customers/', { token }),
  orders: (token) => request('/orders/', { token }),
  process: (token, message, business_id) => request('/orders/process/', { token, method: 'POST', body: { message, business_id } }),
  updateOrder: (token, id, body) => request(`/orders/${id}/`, { token, method: 'PATCH', body }),
  createProduct: (token, body) => request('/products/', { token, method: 'POST', body }),
  updateProduct: (token, id, body) => request(`/products/${id}/`, { token, method: 'PATCH', body }),
  deleteProduct: (token, id) => request(`/products/${id}/`, { token, method: 'DELETE' }),
  createCustomer: (token, body) => request('/customers/', { token, method: 'POST', body }),
  updateCustomer: (token, id, body) => request(`/customers/${id}/`, { token, method: 'PATCH', body }),
  deleteCustomer: (token, id) => request(`/customers/${id}/`, { token, method: 'DELETE' }),
};
