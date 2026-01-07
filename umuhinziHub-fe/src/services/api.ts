// src/services/api.ts
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const AUTH_STORAGE_KEY = 'umuhinzihub_auth';

// 1. Create Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 2. Request Interceptor – Add token to header
api.interceptors.request.use(
  (config) => {
    const authData = localStorage.getItem(AUTH_STORAGE_KEY);

    if (authData) {
      try {
        const { token } = JSON.parse(authData);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (e) {
        console.error("Auth parse error:", e);
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// 3. Response Interceptor – Handle 401/403
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && [401, 403].includes(error.response.status)) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      window.location.href = '/login?session=expired';
    }
    return Promise.reject(error);
  }
);

// 4. Reusable API Function
export async function apiFetch<T>(
  endpoint: string,
  options: { method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'; body?: any } = {}
): Promise<T> {
  const { method = 'GET', body } = options;

  try {
    const response = await api({
      url: endpoint,
      method,
      data: body,
    });

    return response.data as T;
  } catch (error: any) {
    const errorMsg =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message;

    throw new Error(errorMsg);
  }
}
