// Auth servisleri ve token yönetimi
import { PostLoginDTO, PostRegisterDTO, APIResponse } from '@/types/models';

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  name: string;
  surname: string;
  email: string;
  password: string;
  phone: string;
  storeName?: string;
}

export interface AuthResponse {
  success: boolean;
  data?: {
    token: string;
    refreshToken: string;
    user: {
      id: string;
      email: string;
      name?: string;
    };
  };
  message?: string;
  title?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// API Base URL - Production'da environment variable'dan gelecek
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Token storage keys
const TOKEN_KEY = 'lorapos_token';
const REFRESH_TOKEN_KEY = 'lorapos_refresh_token';
const USER_KEY = 'lorapos_user';

// Token yönetimi
export const tokenService = {
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  getUser(): any | null {
    if (typeof window === 'undefined') return null;
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  setTokens(token: string, refreshToken: string, user: any): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  clearTokens(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};

// API çağrısı helper - Axios kullanıyor
import api from './http';
import { APIResponse as BackendAPIResponse } from '@/types/models';

async function apiCall<T>(
  endpoint: string,
  options: { method?: string; body?: any; headers?: Record<string, string> } = {}
): Promise<{ success: boolean; data?: T; message?: string; title?: string; type?: string }> {
  try {
    const config: any = {
      method: options.method || 'GET',
      url: endpoint,
    };

    if (options.body) {
      config.data = options.body;
    }

    if (options.headers) {
      config.headers = options.headers;
    }

    const response = await api.request<BackendAPIResponse>(config);
    const apiResponse = response.data;

    // Mesaj kontrolü: önce data içinde, sonra direkt message
    const message = apiResponse.data?.message || apiResponse.message;
    const title = apiResponse.data?.title || apiResponse.title;
    const type = apiResponse.data?.type || apiResponse.type;

    if (!apiResponse.status) {
      return {
        success: false,
        message: message || 'Bir hata oluştu',
        title: title || undefined,
        type: type || undefined,
      };
    }

    return {
      success: true,
      data: apiResponse.data as T,
      message: message || undefined,
      title: title || undefined,
      type: type || undefined,
    };
  } catch (error: any) {
    console.error('API Error:', error);
    
    // Axios error response'dan mesaj al
    const errorMessage = error.response?.data?.message || error.message || 'Bağlantı hatası oluştu';
    
    return {
      success: false,
      message: errorMessage,
      title: error.response?.data?.title || undefined,
      type: error.response?.data?.type || undefined,
    };
  }
}

// Auth API servisleri
export const authApi = {
  // Login
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const loginDTO = new PostLoginDTO({
      Email: credentials.email,
      Password: credentials.password,
      Platform: 'web',
      ClientType: 'admin',
    });

    try {
      // Axios ile direkt çağrı (interceptor token eklemesin)
      const axiosResponse = await api.post('/api/auth/login', loginDTO, {
        headers: {
          'X-Skip-Retry': 'true',
        }
      });

      console.log("🔐 LOGIN RESPONSE:", axiosResponse.data);

      const apiResponse = axiosResponse.data;
      
      if (apiResponse.status && apiResponse.data) {
        // Backend'den dönen token formatını kontrol et
        const token = apiResponse.data.token || apiResponse.data.accessToken;
        const refreshToken = apiResponse.data.refreshToken;
        const user = apiResponse.data.user || apiResponse.data;

        console.log("🔐 TOKEN DATA:", { 
          hasToken: !!token, 
          hasRefreshToken: !!refreshToken,
          hasUser: !!user 
        });

        if (token) {
          tokenService.setTokens(token, refreshToken || token, user);
          console.log("✅ TOKEN SAVED:", { 
            tokenLength: token.length,
            tokenExists: !!tokenService.getToken()
          });
        }

        return {
          success: true,
          data: {
            token: token,
            refreshToken: refreshToken || token,
            user: user,
          },
        };
      }

      // Mesaj kontrolü: önce data içinde, sonra direkt message
      const message = apiResponse.data?.message || apiResponse.message;
      const title = apiResponse.data?.title || apiResponse.title;
      const type = apiResponse.data?.type || apiResponse.type;

      return {
        success: false,
        message: message || 'Giriş başarısız',
        title: title,
        type: type,
      };
    } catch (error: any) {
      console.error("❌ LOGIN ERROR:", error.response?.data || error.message);
      
      // Error response'dan mesaj al (data içinde veya direkt)
      const errorResponse = error.response?.data;
      const errorMessage = errorResponse?.data?.message || errorResponse?.message || error.message || 'Giriş başarısız';
      const errorTitle = errorResponse?.data?.title || errorResponse?.title;
      const errorType = errorResponse?.data?.type || errorResponse?.type;

      return {
        success: false,
        message: errorMessage,
        title: errorTitle,
        type: errorType,
      };
    }
  },

  // Register
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const registerDTO = new PostRegisterDTO({
      Name: data.name,
      SurName: data.surname,
      Email: data.email,
      Password: data.password,
      Phone: data.phone,
      StoreName: data.storeName,
      Platform: 'web',
      ClientType: 'admin',
    });

    const response = await apiCall<{
      token: string;
      refreshToken: string;
      user: any;
    }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(registerDTO),
    });

    if (response.success && response.data) {
      tokenService.setTokens(
        response.data.token,
        response.data.refreshToken,
        response.data.user
      );
    }

    return response as AuthResponse;
  },

  // Refresh Token
  async refreshToken(): Promise<AuthResponse> {
    const refreshToken = tokenService.getRefreshToken();
    
    if (!refreshToken) {
      return {
        success: false,
        message: 'Refresh token bulunamadı',
      };
    }

    try {
      // Axios ile direkt çağrı (interceptor'dan geçmemesi için)
      const response = await api.post<BackendAPIResponse>('/api/auth/refresh', { refreshToken }, {
        headers: {
          'X-Skip-Retry': 'true',
        }
      });

      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        const newToken = apiResponse.data.token;
        const newRefreshToken = apiResponse.data.refreshToken || refreshToken;
        const user = apiResponse.data.user || tokenService.getUser();

        if (newToken && user) {
          tokenService.setTokens(newToken, newRefreshToken, user);
        }

        // Mesaj kontrolü: önce data içinde, sonra direkt message
        const message = apiResponse.data?.message || apiResponse.message;

        return {
          success: true,
          data: {
            token: newToken,
            refreshToken: newRefreshToken,
            user: user,
          },
          message: message,
        };
      }

      // Mesaj kontrolü: önce data içinde, sonra direkt message
      const message = apiResponse.data?.message || apiResponse.message;

      return {
        success: false,
        message: message || 'Token yenilenemedi',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Token yenilenemedi',
      };
    }
  },

  // Logout
  async logout(): Promise<{ success: boolean; message?: string }> {
    const response = await apiCall('/api/auth/logout', {
      method: 'POST',
    });

    tokenService.clearTokens();

    return response;
  },
};

// Genel API çağrısı (diğer endpoint'ler için)
export async function apiRequest<T>(
  endpoint: string,
  options: { method?: string; body?: any; headers?: Record<string, string> } = {}
): Promise<{ success: boolean; data?: T; message?: string }> {
  return apiCall<T>(endpoint, options);
}

