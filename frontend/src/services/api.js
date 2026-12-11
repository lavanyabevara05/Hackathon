import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const BACKEND_ORIGIN = import.meta.env.VITE_BACKEND_ORIGIN || '';

export const TOKEN_KEY = 'ps_access_token';
export const USER_KEY = 'ps_user';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const path = window.location.pathname;
      if (path !== '/login' && !error.config?.url?.includes('/auth/login')) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        window.dispatchEvent(new Event('ps:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export function resolveAudioUrl(audioUrl) {
  if (!audioUrl) return null;
  if (audioUrl.startsWith('http://') || audioUrl.startsWith('https://') || audioUrl.startsWith('blob:')) {
    return audioUrl;
  }
  if (BACKEND_ORIGIN && audioUrl.startsWith('/uploads')) {
    return `${BACKEND_ORIGIN.replace(/\/$/, '')}${audioUrl}`;
  }
  return audioUrl;
}

export function getWebSocketUrl(token) {
  const explicit = import.meta.env.VITE_WS_URL;
  if (explicit) {
    return `${explicit}?token=${encodeURIComponent(token)}`;
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws/notifications?token=${encodeURIComponent(token)}`;
}

export default api;
