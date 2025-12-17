'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { tokenService, authApi, LoginRequest } from '@/services/auth';
import { userApi, UserInfo } from '@/services/user';

interface User extends UserInfo {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  fetchUserInfo: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Kullanıcı bilgilerini API'den çek
  const fetchUserInfo = useCallback(async () => {
    try {
      const response = await userApi.getUserInfo();
      if (response.success && response.data) {
        setUser(response.data as User);
        // localStorage'a da kaydet
        tokenService.setTokens(
          tokenService.getToken() || '',
          tokenService.getRefreshToken() || '',
          response.data
        );
      }
    } catch (error) {
      console.error('Kullanıcı bilgileri alınamadı:', error);
    }
  }, []);

  useEffect(() => {
    // Sayfa yüklendiğinde token kontrolü
    const initAuth = async () => {
      const storedUser = tokenService.getUser();
      const token = tokenService.getToken();

      if (token && storedUser) {
        setUser(storedUser);
        // API'den güncel kullanıcı bilgilerini çek
        await fetchUserInfo();
      } else {
        // Token yoksa veya geçersizse refresh dene
        const refreshToken = tokenService.getRefreshToken();
        if (refreshToken) {
          try {
            const response = await authApi.refreshToken();
            if (response.success && response.data) {
              setUser(response.data.user);
              // API'den güncel kullanıcı bilgilerini çek
              await fetchUserInfo();
            } else {
              tokenService.clearTokens();
            }
          } catch (error) {
            tokenService.clearTokens();
          }
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  // Protected routes kontrolü
  useEffect(() => {
    if (isLoading) return;
    
    const isPublicRoute = pathname === '/login';
    const isAuthenticated = tokenService.isAuthenticated() || !!user;

    if (!isAuthenticated && !isPublicRoute) {
      router.push('/login');
    } else if (isAuthenticated && isPublicRoute) {
      router.push('/');
    }
  }, [pathname, isLoading, user, router]);

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await authApi.login(credentials);
      if (response.success && response.data) {
        setUser(response.data.user);
        router.push('/');
        return { success: true };
      }
      return { success: false, message: response.message || 'Giriş başarısız' };
    } catch (error) {
      return { success: false, message: 'Bir hata oluştu' };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      tokenService.clearTokens();
      router.push('/login');
    }
  };

  const refreshAuth = async () => {
    try {
      const response = await authApi.refreshToken();
      if (response.success && response.data) {
        setUser(response.data.user);
      } else {
        logout();
      }
    } catch (error) {
      logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshAuth,
        fetchUserInfo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

