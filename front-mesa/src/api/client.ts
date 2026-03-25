import axios from 'axios';
import type { LoginResponse, RefreshRequest } from '@/types';

const ACCESS_TOKEN_KEY = 'mesa_access_token';
const REFRESH_TOKEN_KEY = 'mesa_refresh_token';

export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  set: (access: string, refresh: string) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

const client = axios.create({
  baseURL: '/v1',
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach JWT ──────────────
client.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor: auto-refresh on 401 ───
let isRefreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      const refreshToken = tokenStorage.getRefresh();
      if (!refreshToken) {
        tokenStorage.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve) => {
          refreshQueue.push((token: string) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`;
            resolve(client(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const body: RefreshRequest = { refreshToken };
        const { data } = await axios.post<LoginResponse>('/v1/auth/refresh', body);
        const newAccess = data.accessToken;
        const newRefresh = data.refreshToken;
        tokenStorage.set(newAccess, newRefresh);
        client.defaults.headers['Authorization'] = `Bearer ${newAccess}`;
        refreshQueue.forEach((cb) => cb(newAccess));
        refreshQueue = [];
        originalRequest.headers['Authorization'] = `Bearer ${newAccess}`;
        return client(originalRequest);
      } catch {
        tokenStorage.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default client;
