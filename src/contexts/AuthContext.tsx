'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { tokenService, authApi, LoginRequest } from '@/services/auth';
import { userApi } from '@/services/user';
import { UserDTO } from '@/types/models';



interface AuthContextType {
  user: UserDTO | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  fetchUserInfo: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Kullanıcı bilgilerini API'den çek - useRef ile çift çağrıyı önle
  const fetchingRef = React.useRef(false);
  const fetchUserInfo = useCallback(async () => {
    // Eğer zaten bir istek devam ediyorsa, yeni istek atma
    if (fetchingRef.current) {
      console.log('⚠️ [AUTH CONTEXT] fetchUserInfo zaten çalışıyor, yeni istek atılmadı');
      return;
    }

    fetchingRef.current = true;
    try {
      console.log('📡 [AUTH CONTEXT] fetchUserInfo API çağrısı başlatıldı');
      const response = await userApi.getUserInfo();
      if (response.status && response.data) {
        // UserDTO'yu User interface'ine dönüştür
        const userData: UserDTO = {
          ...response.data,
        };
        setUser(userData as UserDTO);
        // Cookie'ye kaydet
        console.log('📝 [AUTH CONTEXT] setTokens çağrılıyor - fetchUserInfo başarılı');
        tokenService.setTokens(
          tokenService.getToken() || '',
          tokenService.getRefreshToken() || '',
          response.data
        );
      }
    } catch (error) {
      console.error('Kullanıcı bilgileri alınamadı:', error);
    } finally {
      fetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    // Sayfa yüklendiğinde token kontrolü - sadece bir kez çalışsın
    let isMounted = true;
    const initAuth = async () => {
      const storedUser = tokenService.getUser();
      const token = tokenService.getToken();

      if (token && storedUser) {
        // UserDTO'yu User interface'ine dönüştür
        const userData: UserDTO = {
          ...storedUser
        };
        if (isMounted) {
          setUser(userData as UserDTO);
        }
        // API'den güncel kullanıcı bilgilerini çek (sadece bir kez)
        await fetchUserInfo();
      } else {
        // Token yoksa veya geçersizse refresh dene
        const refreshToken = tokenService.getRefreshToken();
        if (refreshToken) {
          try {
            const response = await authApi.refreshToken();
            if (response.success && response.data && response.data.user) {
              const user = response.data.user as any;
              const userData: UserDTO = {
                ...user,
              };
              if (isMounted) {
                setUser(userData as UserDTO);
              }
              // API'den güncel kullanıcı bilgilerini çek (sadece bir kez)
              await fetchUserInfo();
            } else {
              console.log('🚨 [AUTH CONTEXT] clearTokens çağrılıyor - Refresh token response başarısız');
              tokenService.clearTokens();
            }
          } catch (error) {
            console.log('🚨 [AUTH CONTEXT] clearTokens çağrılıyor - Refresh token exception');
            tokenService.clearTokens();
          }
        }
      }
      if (isMounted) {
        setIsLoading(false);
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Sadece mount'ta bir kez çalışsın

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
      if (response.success && response.data && response.data.user) {
        const user = response.data.user as any;
        const userData: UserDTO = {
          ...user,
        };
        setUser(userData as UserDTO);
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
      console.log('🚨 [AUTH CONTEXT] clearTokens çağrılıyor - Logout');
      tokenService.clearTokens();
      router.push('/login');
    }
  };

  const refreshAuth = async () => {
    try {
      const response = await authApi.refreshToken();
      if (response.success && response.data && response.data.user) {
        const user = response.data.user as any;
        const userData: UserDTO = {
          ...user,
        };
        setUser(userData as UserDTO);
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

