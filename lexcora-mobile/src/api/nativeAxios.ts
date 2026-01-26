import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestHeaders,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Uniform API envelope used across backend endpoints
export type ApiResponse<T = unknown> = {
  success: boolean;
  message?: string;
  data?: T;
  meta?: unknown;
  errorCode?: string;
  errors?: unknown;
};

const baseURL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  process.env.REACT_NATIVE_API_BASE_URL ||
  'https://api.lexcora.com/api';

const api: AxiosInstance = axios.create({
  baseURL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
  // withCredentials intentionally omitted for React Native
});

export const bootstrapAuth = async () => {
  try {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      api.defaults.headers.Authorization = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.Authorization;
    }
  } catch {
    // Swallow storage errors; network calls will proceed unauthenticated
  }
};

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  try {
    // Respect per-request overrides while keeping defaults in sync
    const hasAuthHeader =
      typeof config.headers?.Authorization === 'string' &&
      config.headers.Authorization.length > 0;

    if (!hasAuthHeader) {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers = {
          ...(config.headers || {}),
          Authorization: `Bearer ${token}`,
        } as AxiosRequestHeaders;
      }
    }
  } catch {
    // Ignore header hydration issues to avoid blocking the request
  }
  return config;
});

const normalizeError = (error: AxiosError<ApiResponse>): ApiResponse<null> => {
  const message =
    (error.response?.data as ApiResponse)?.message ||
    error.message ||
    'Request failed';

  const errorCode =
    (error.response?.data as ApiResponse)?.errorCode ||
    (error.response?.status === 401 ? 'UNAUTHORIZED' : 'BAD_REQUEST');

  return {
    success: false,
    message,
    errorCode,
    errors: (error.response?.data as ApiResponse)?.errors,
  };
};

api.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => response,
  async (error: AxiosError<ApiResponse>) => {
    if (error.response?.status === 401) {
      try {
        await AsyncStorage.removeItem('authToken');
      } catch {
        // ignore cleanup failures
      }
      delete api.defaults.headers.Authorization;
    }
    return Promise.reject(normalizeError(error));
  }
);

export default api;
