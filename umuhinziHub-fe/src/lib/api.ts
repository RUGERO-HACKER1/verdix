// src/lib/api.ts
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export type ApiResponse<T = any> = {
  success: boolean;
  message?: string;
  count?: number;
  totalPages?: number;
  currentPage?: number;
  data?: T;
};

/**
 * Small wrapper around fetch that:
 * - prefixes the API base URL
 * - attaches headers (json + optional auth)
 * - throws on non-ok
 */
export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {},
  token?: string,
  signal?: AbortSignal
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {}),
    'Content-Type': 'application/json',
  };

  if (token) headers['Authorization'] = `Bearer ${token}`;

  const fetchOptions: RequestInit = {
    ...options,
    headers,
    signal,
  };

  const res = await fetch(url, fetchOptions);

  // If there's no body (204) return minimal response
  if (res.status === 204) {
    return { success: true } as ApiResponse<T>;
  }

  // read json safely
  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    // try to pick a friendly message before throwing
    const errMsg = json?.message || json?.error || `HTTP error ${res.status}`;
    const error: any = new Error(errMsg);
    error.status = res.status;
    error.body = json;
    throw error;
  }

  return json as ApiResponse<T>;
}
