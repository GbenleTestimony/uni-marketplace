// One place for every call to the backend. Pages never use fetch directly.
const BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'marketplace_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      data?.error?.message || 'Something went wrong',
      res.status,
      data?.error?.details
    );
  }
  return data;
}

// Drops empty values so we never send "?q=&category=" to the server.
const toQueryString = (params = {}) => {
  const clean = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return new URLSearchParams(clean).toString();
};

export const api = {
  // auth + profile
  signup: (body) => request('/auth/signup', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),
  updateMe: (body) => request('/users/me', { method: 'PATCH', body }),

  // listings
  listings: (params) => request(`/listings?${toQueryString(params)}`),
  myListings: () => request('/listings/mine'),
  listing: (id) => request(`/listings/${id}`),
  createListing: (body) => request('/listings', { method: 'POST', body }),
  updateListing: (id, body) => request(`/listings/${id}`, { method: 'PATCH', body }),
  deleteListing: (id) => request(`/listings/${id}`, { method: 'DELETE' }),

  // interests + reports
  expressInterest: (id, body = {}) => request(`/listings/${id}/interests`, { method: 'POST', body }),
  reportListing: (id, body) => request(`/listings/${id}/reports`, { method: 'POST', body }),
  myInterests: () => request('/interests/mine'),
  receivedInterests: () => request('/interests/received'),
  withdrawInterest: (id) => request(`/interests/${id}`, { method: 'DELETE' }),
};
