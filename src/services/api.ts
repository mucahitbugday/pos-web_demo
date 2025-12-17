// Axios instance ve interceptor'lar - Tek dosya
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { tokenService } from './auth';
import { APIResponse } from '@/types/models';

// Next.js rewrites kullanıldığı için baseURL boş (relative path)
const getBaseURL = () => {
  return '';
};

// Axios instance oluştur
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
        console.log('🚨 [API INTERCEPTOR] clearTokens çağrılıyor - Retry veya Skip-Retry flag var');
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
          console.log('🚨 [API INTERCEPTOR] clearTokens çağrılıyor - Refresh token yok');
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
            // User bilgisi gelmezse mevcut user bilgisini koru
            const existingUser = tokenService.getUser();
            const userToSave = responseData?.user || existingUser;
            
            console.log('🔄 [API INTERCEPTOR] setTokens çağrılıyor - Token refresh başarılı', {
              hasUser: !!userToSave,
              userFromResponse: !!responseData?.user,
              existingUser: !!existingUser
            });
            tokenService.setTokens(newToken, newRefreshToken || refreshToken, userToSave);

            // Orijinal isteği yeni token ile tekrar dene
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            return api(originalRequest);
          } else {
            console.log('🚨 [API INTERCEPTOR] clearTokens çağrılıyor - Token refresh başarısız (newToken yok)');
            tokenService.clearTokens();
            if (typeof window !== 'undefined') {
              window.location.href = '/login';
            }
            return Promise.reject(error);
          }
        } else {
          console.log('🚨 [API INTERCEPTOR] clearTokens çağrılıyor - Token refresh response başarısız');
          tokenService.clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }
      } catch (refreshErr: any) {
        console.log('🚨 [API INTERCEPTOR] clearTokens çağrılıyor - Token refresh exception:', refreshErr.message);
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

// Axios instance'ı export et
export default api;
