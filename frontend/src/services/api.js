// src/services/api.js
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// On a physical device set EXPO_PUBLIC_API_URL to your computer's local IP,
// e.g. EXPO_PUBLIC_API_URL=http://192.168.1.100:5000/api in frontend/.env
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Bypass-Tunnel-Reminder': 'true'
  },
});

// Attach JWT on every request
api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    const lang = await AsyncStorage.getItem('app_language') || 'ar';
    config.headers['Accept-Language'] = lang;
  } catch (e) { /* ignore */ }
  return config;
});

// Handle expired token with silent refresh
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const orig = error.config;
    if (
      error.response?.status === 401 &&
      error.response?.data?.code === 'TOKEN_EXPIRED' &&
      !orig._retry
    ) {
      orig._retry = true;
      try {
        const res = await api.post('/auth/refresh');
        const { token } = res.data.data;
        await AsyncStorage.setItem('auth_token', token);
        orig.headers.Authorization = `Bearer ${token}`;
        return api(orig);
      } catch {
        await AsyncStorage.multiRemove(['auth_token', 'user_data']);
      }
    }
    return Promise.reject(error.response?.data || error);
  }
);

// Named export used by older slices
export const apiService = api;
export default api;
