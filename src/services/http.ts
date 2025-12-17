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

// ▶ Request Interceptor — Token Ekle + Error Handling
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      // Skip retry flag'i varsa token ekleme (refresh token istekleri için)
      if (config.headers?.['X-Skip-Retry']) {
        return config;
      }

      const token = tokenService.getToken();

      console.log("📤 REQUEST", {
        url: config.url,
        baseURL: config.baseURL,
        method: config.method,
        hasToken: !!token,
        tokenPreview: token ? `${token.substring(0, 20)}...` : 'NO TOKEN',
      });

      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log("✅ TOKEN ADDED TO REQUEST");
      } else {
        console.warn("⚠️ NO TOKEN AVAILABLE FOR REQUEST");
      }

      return config;
    } catch (error) {
      console.error("❌ REQUEST INTERCEPTOR ERROR:", error);
      return Promise.reject(error);
    }
  },
  (error: AxiosError) => {
    console.error("❌ REQUEST ERROR:", error);
    return Promise.reject(error);
  }
);

// ▶ Response Interceptor — Better Error Handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log("📥 RESPONSE", {
      url: response.config.url,
      status: response.status,
      statusText: response.statusText,
      hasData: !!response.data,
    });

    return response;
  },

  async (error: AxiosError<APIResponse>) => {
    console.log("❌ RESPONSE ERROR", {
      message: error.message,
      code: error.code,
      url: error.config?.url,
      status: error.response?.status,
      statusText: error.response?.statusText,
      responseData: error.response?.data,
    });

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Network Error Handling
    if (error.message === 'Network Error' || !error.response) {
      console.error("🌐 NETWORK ERROR - Kontrol et:", {
        message: error.message,
        code: error.code,
        isNetworkError: !error.response,
      });
      return Promise.reject(error);
    }

    // Token Refresh - Only if status is 401 and not already retried
    if (error.response?.status === 401) {
      console.log("🔒 401 Unauthorized detected");
      
      // Eğer bu zaten retry'den geliyorsa veya refresh endpoint'iyse skip et
      if (originalRequest._retry || originalRequest.headers?.['X-Skip-Retry']) {
        console.log("⚠️ Already retried or refresh endpoint - skipping retry");
        // Token geçersiz, logout yap
        tokenService.clearTokens();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      console.log("🔄 401 DETECTED - Starting token refresh...");

      try {
        const refreshToken = tokenService.getRefreshToken();

        console.log("🔄 Refresh Token exists:", !!refreshToken);

        if (!refreshToken) {
          console.log("⚠️ NO REFRESH TOKEN - Redirecting to login");
          tokenService.clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }

        console.log("🔄 Calling /api/auth/refresh endpoint...");

        // Refresh isteğinde retry olmaması için özel flag ekle
        const refreshResponse = await axios.post<APIResponse>(
          `${getBaseURL()}/api/auth/refresh`,
          { refreshToken },
          {
            headers: {
              'X-Skip-Retry': 'true', // Refresh isteği retry yapmamalı
              'Content-Type': 'application/json',
            }
          }
        );

        console.log("🔄 Refresh Response Status:", refreshResponse.status);
        console.log("🔄 Refresh Response Data:", refreshResponse.data);

        if (refreshResponse.status === 200 && refreshResponse.data?.status) {
          // Token'lar data içinde gelebilir
          const responseData = refreshResponse.data?.data || refreshResponse.data;
          const newToken = responseData?.token || responseData?.accessToken;
          const newRefreshToken = responseData?.refreshToken;

          if (newToken) {
            console.log("✅ New token received, saving...");
            
            // Token'ı kaydet
            const user = tokenService.getUser();
            if (user) {
              tokenService.setTokens(newToken, newRefreshToken || refreshToken, user);
            } else {
              // User bilgisi yoksa sadece token'ları kaydet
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

            console.log("🔄 Retrying original request with new token...");
            return api(originalRequest);
          } else {
            console.log("❌ No token in refresh response");
            tokenService.clearTokens();
            if (typeof window !== 'undefined') {
              window.location.href = '/login';
            }
            return Promise.reject(error);
          }
        } else {
          console.log("❌ Refresh failed - Status:", refreshResponse.status);
          tokenService.clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }
      } catch (refreshErr: any) {
        console.log("❌ REFRESH TOKEN FAILED:", refreshErr.message);
        console.log("❌ Refresh Error Details:", refreshErr.response?.data);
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

