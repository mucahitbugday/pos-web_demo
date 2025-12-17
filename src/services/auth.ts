// Auth servisleri ve token yönetimi
import Cookies from 'js-cookie';
import { PostLoginDTO, PostRegisterDTO, APIResponse, UserDTO } from '@/types/models';

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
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

// Token storage keys
const TOKEN_KEY = 'lorapos_token';
const REFRESH_TOKEN_KEY = 'lorapos_refresh_token';
const USER_KEY = 'lorapos_user';

// Cookie ayarları - Güvenli
const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    expires: 7, // 7 gün
    secure: isProduction, // Production'da HTTPS zorunlu
    sameSite: 'strict' as const, // CSRF koruması
    path: '/', // Tüm path'lerde erişilebilir
  };
};

// Token yönetimi - Cookie kullanır
export const tokenService = {
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return Cookies.get(TOKEN_KEY) || null;
  },

  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return Cookies.get(REFRESH_TOKEN_KEY) || null;
  },

  getUser(): UserDTO | null {
    if (typeof window === 'undefined') return null;
    const userCookie = Cookies.get(USER_KEY);
    return userCookie ? new UserDTO(JSON.parse(userCookie)) : null;
  },

  setTokens(token: string, refreshToken: string, user: any): void {
    if (typeof window === 'undefined') return;

    const cookieOptions = getCookieOptions();

    // Token'ları cookie'ye kaydet
    Cookies.set(TOKEN_KEY, token, cookieOptions);
    Cookies.set(REFRESH_TOKEN_KEY, refreshToken, cookieOptions);
    // Kullanıcı bilgilerini UserDTO modeli ile cookie'ye kaydet
    // User bilgisi varsa güncelle, yoksa mevcut bilgiyi koru
    if (user) {
      const userDTO = new UserDTO(user);
      Cookies.set(USER_KEY, JSON.stringify(userDTO), cookieOptions);
    } else {
      // User bilgisi yoksa mevcut user bilgisini koru (sadece token'ları güncelle)
      const existingUser = this.getUser();
      if (existingUser) {
        // Mevcut user bilgisini koru, sadece token'ları güncelle
        Cookies.set(USER_KEY, JSON.stringify(existingUser), cookieOptions);
      }
    }
  },

  clearTokens(): void {
    if (typeof window === 'undefined') return;

    const cookieOptions = getCookieOptions();

    // Cookie'leri sil
    Cookies.remove(TOKEN_KEY, { path: cookieOptions.path });
    Cookies.remove(REFRESH_TOKEN_KEY, { path: cookieOptions.path });
    Cookies.remove(USER_KEY, { path: cookieOptions.path });
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};

// API çağrısı - Doğrudan axios kullanır
import api from './api';
import { APIResponse as BackendAPIResponse } from '@/types/models';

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
        // User bilgisi gelmezse mevcut user bilgisini koru
        const existingUser = tokenService.getUser();
        const user = apiResponse.data.user || existingUser;

        if (newToken) {
          // User bilgisi varsa güncelle, yoksa mevcut bilgiyi koru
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
    try {
      const response = await api.post<BackendAPIResponse>('/api/auth/logout');
      const apiResponse = response.data;

      tokenService.clearTokens();

      return {
        success: apiResponse.status,
        message: apiResponse.message || undefined,
        title: apiResponse.title || undefined,
        type: apiResponse.type || undefined,
      };
    } catch (error: any) {
      tokenService.clearTokens();
      const errorResponse = error.response?.data as BackendAPIResponse;
      return {
        success: false,
        message: errorResponse?.message || 'Çıkış yapılamadı',
        title: errorResponse?.title || undefined,
        type: errorResponse?.type || undefined,
      };
    }
  },
};

