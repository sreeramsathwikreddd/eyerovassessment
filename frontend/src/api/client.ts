import type { Equipment, EquipmentInput, LoginResponse, Operator } from '../types/equipment';

const base = import.meta.env.VITE_API_BASE || '/api';
const tokenKey = 'eyerov.operator.token';
export const getToken = (): string | null => localStorage.getItem(tokenKey);
export const saveToken = (token: string): void => localStorage.setItem(tokenKey, token);
export const clearToken = (): void => localStorage.removeItem(tokenKey);

async function request<T>(path: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  if (auth && getToken()) headers.set('Authorization', `Bearer ${getToken()}`);
  const response = await fetch(`${base}${path}`, { ...options, headers });
  if (response.status === 204) return undefined as T;
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || 'Request failed. Please try again.');
  return data as T;
}

export const api = {
  login: (email: string, password: string) => request<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => request<{ operator: Operator }>('/auth/me', {}, true),
  list: async (params: URLSearchParams = new URLSearchParams()) => (await request<{ equipment: Equipment[] }>(`/equipment${params.size ? `?${params}` : ''}`)).equipment,
  create: async (input: EquipmentInput) => (await request<{ equipment: Equipment }>('/equipment', { method: 'POST', body: JSON.stringify(input) }, true)).equipment,
  update: async (id: string, input: EquipmentInput) => (await request<{ equipment: Equipment }>(`/equipment/${id}`, { method: 'PUT', body: JSON.stringify(input) }, true)).equipment,
  setStatus: async (id: string, status: EquipmentInput['status']) => (await request<{ equipment: Equipment }>(`/equipment/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }, true)).equipment,
  remove: (id: string) => request<void>(`/equipment/${id}`, { method: 'DELETE' }, true),
};
