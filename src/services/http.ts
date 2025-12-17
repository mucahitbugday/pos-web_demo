import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { tokenService } from './auth';
import { APIResponse } from '@/types/models';

// Platform-specific base URL
// Next.js rewrites kullanıldığı için sadece /api kullanıyoruz
const getBaseURL = () => {
  // Next.js rewrites ile proxy kullanıldığı için baseURL boş (relative path)
  // Bu şekilde CORS sorunları olmaz ve cookie'ler çalışır
  return '';
};

const api: AxiosInstance = axios.create({
  baseURL: getBaseURL(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ▶ Request Interceptor — Token Ekle
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      // Skip retry flag'i varsa token ekleme (refresh token istekleri için)
      if (config.headers?.['X-Skip-Retry']) {
        return config;
      }

      const token = tokenService.getToken();

      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    } catch (error) {
      return Promise.reject(error);
    }
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// ▶ Response Interceptor — Token Refresh
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError<APIResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Network Error Handling
    if (error.message === 'Network Error' || !error.response) {
      return Promise.reject(error);
    }

    // Token Refresh - Only if status is 401 and not already retried
    if (error.response?.status === 401) {
      // Eğer bu zaten retry'den geliyorsa veya refresh endpoint'iyse skip et
      if (originalRequest._retry || originalRequest.headers?.['X-Skip-Retry']) {
        tokenService.clearTokens();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        const refreshToken = tokenService.getRefreshToken();
        if (!refreshToken) {
          tokenService.clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }

        // Refresh isteğinde retry olmaması için özel flag ekle
        const refreshResponse = await axios.post<APIResponse>(
          `${getBaseURL()}/api/auth/refresh`,
          { refreshToken },
          {
            headers: {
              'X-Skip-Retry': 'true',
              'Content-Type': 'application/json',
            }
          }
        );

        if (refreshResponse.status === 200 && refreshResponse.data?.status) {
          const responseData = refreshResponse.data?.data || refreshResponse.data;
          const newToken = responseData?.token || responseData?.accessToken;
          const newRefreshToken = responseData?.refreshToken;

          if (newToken) {
            const user = tokenService.getUser();
            if (user) {
              tokenService.setTokens(newToken, newRefreshToken || refreshToken, user);
            } else {
              if (typeof window !== 'undefined') {
                localStorage.setItem('lorapos_token', newToken);
                if (newRefreshToken) {
                  localStorage.setItem('lorapos_refresh_token', newRefreshToken);
                }
              }
            }

            // Orijinal isteği yeni token ile tekrar dene
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            return api(originalRequest);
          } else {
            tokenService.clearTokens();
            if (typeof window !== 'undefined') {
              window.location.href = '/login';
            }
            return Promise.reject(error);
          }
        } else {
          tokenService.clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }
      } catch (refreshErr: any) {
        tokenService.clearTokens();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
