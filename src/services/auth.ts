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
  message?: string | null;
  title?: string | null;
  type?: 'success' | 'error' | 'warning' | 'info' | null;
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

// API çağrısı helper - Ortak apiRequest kullanır
import api from './http';
import { APIResponse as BackendAPIResponse } from '@/types/models';
import { apiRequest, ApiResponse } from './api';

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
      const axiosResponse = await api.post<BackendAPIResponse>('/api/auth/login', loginDTO, {
        headers: {
          'X-Skip-Retry': 'true',
        }
      });

      const apiResponse = axiosResponse.data;
      
      if (apiResponse.status && apiResponse.data) {
        // Backend'den dönen token formatını kontrol et
        const token = apiResponse.data.token || apiResponse.data.accessToken;
        const refreshToken = apiResponse.data.refreshToken;
        const user = apiResponse.data.user || apiResponse.data;

        if (token) {
          tokenService.setTokens(token, refreshToken || token, user);
        }

        return {
          success: true,
          data: {
            token: token,
            refreshToken: refreshToken || token,
            user: user,
          },
          message: apiResponse.message || undefined,
          title: apiResponse.title || undefined,
          type: apiResponse.type || undefined,
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Giriş başarısız',
        title: apiResponse.title || undefined,
        type: apiResponse.type || undefined,
      };
    } catch (error: any) {
      const errorResponse = error.response?.data as BackendAPIResponse;
      return {
        success: false,
        message: errorResponse?.message || error.message || 'Giriş başarısız',
        title: errorResponse?.title || undefined,
        type: errorResponse?.type || undefined,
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

    const response = await apiRequest<{
      token: string;
      refreshToken: string;
      user: any;
    }>('/api/auth/register', {
      method: 'POST',
      data: registerDTO,
    });

    if (response.success && response.data) {
      tokenService.setTokens(
        response.data.token,
        response.data.refreshToken,
        response.data.user
      );
    }

    return {
      success: response.success,
      data: response.data,
      message: response.message || undefined,
      title: response.title || undefined,
      type: response.type || undefined,
    };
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

        return {
          success: true,
          data: {
            token: newToken,
            refreshToken: newRefreshToken,
            user: user,
          },
          message: apiResponse.message || undefined,
          title: apiResponse.title || undefined,
          type: apiResponse.type || undefined,
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Token yenilenemedi',
        title: apiResponse.title || undefined,
        type: apiResponse.type || undefined,
      };
    } catch (error: any) {
      const errorResponse = error.response?.data as BackendAPIResponse;
      return {
        success: false,
        message: errorResponse?.message || 'Token yenilenemedi',
        title: errorResponse?.title || undefined,
        type: errorResponse?.type || undefined,
      };
    }
  },

  // Logout
  async logout(): Promise<{ success: boolean; message?: string; title?: string; type?: string }> {
    const response = await apiRequest('/api/auth/logout', {
      method: 'POST',
    });

    tokenService.clearTokens();

    return {
      success: response.success,
      message: response.message || undefined,
      title: response.title || undefined,
      type: response.type || undefined,
    };
  },
};

