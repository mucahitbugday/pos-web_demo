'use client';

import Sidebar from './Sidebar';
import { Bell, Search, User, HelpCircle, LogOut } from 'lucide-react';
import React, { useState, useEffect, memo } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { tokenService } from '@/services/auth';
import { UserDTO } from '@/types/models';
import swal from '@/utils/swal';

function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Login sayfasında Layout'u render etme
  if (pathname === '/login') {
    return <>{children}</>;
  }
  const { logout: logoutAuth } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  // Hydration mismatch'i önlemek için başlangıçta null
  const [user, setUser] = useState<UserDTO | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // Hydration sonrası cookie'den kullanıcı bilgilerini yükle
  useEffect(() => {
    setIsMounted(true);
    const loadUserFromCookie = () => {
      try {
        const cookieUser = tokenService.getUser();
        if (cookieUser) {
          setUser(cookieUser);
        }
      } catch (error) {
        console.error('User bilgisi yüklenirken hata:', error);
      }
    };

    // İlk yükleme
    loadUserFromCookie();

    // Cookie değişikliklerini dinle - Daha uzun aralıklarla (gereksiz API çağrılarını önlemek için)
    const interval = setInterval(() => {
      const cookieUser = tokenService.getUser();
      if (cookieUser) {
        // Cookie'de user bilgisi varsa state'i güncelle
        setUser(prevUser => {
          // Eğer state'te user yoksa veya farklıysa güncelle
          if (!prevUser || (cookieUser.UserID && prevUser.UserID !== cookieUser.UserID)) {
            return cookieUser;
          }
          return prevUser;
        });
      } else {
        // Cookie'de user yoksa, state'i temizle
        setUser(prevUser => {
          if (prevUser) {
            return null;
          }
          return prevUser;
        });
      }
    }, 10000); // 10 saniyede bir kontrol et (3 saniyeden daha uzun)
    
    // Focus event - Sayfa focus olduğunda cookie'yi kontrol et
    const handleFocus = () => {
      loadUserFromCookie();
    };
    window.addEventListener('focus', handleFocus);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, []); // Sadece mount olduğunda çalış

  // User bilgisi kaybolduğunda tekrar yükle
  useEffect(() => {
    if (isMounted && !user) {
      const cookieUser = tokenService.getUser();
      if (cookieUser) {
        setUser(cookieUser);
      }
    }
  }, [user, isMounted]);

  const handleLogout = async () => {
    const result = await swal.confirm(
      'Çıkış Yap',
      'Çıkış yapmak istediğinize emin misiniz?'
    );

    if (result.isConfirmed) {
      try {
        await logoutAuth();
        swal.toast('Çıkış yapıldı', 'success');
      } catch (error) {
        console.error('Logout error:', error);
        swal.toast('Çıkış yapıldı', 'success');
      }
    }
  };

  return (
    <div className="flex h-screen" style={{ backgroundColor: 'var(--background)' }}>
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Header - More Corporate */}
        <header
          className="border-b h-20 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-20"
          style={{
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderColor: 'var(--header-border)',
          }}
        >
          {/* Search Section */}
          <div className="flex-1 max-w-2xl hidden md:block">
            <div className="relative">
              <Search
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                placeholder="Ara... (Müşteri, ürün, satış ID)"
                className="w-full pl-12 pr-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
                style={{
                  backgroundColor: 'var(--surface)',
                  color: 'var(--on-surface)',
                  borderColor: 'var(--border-color)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'var(--primary)';
                  e.currentTarget.style.boxShadow = '0 0 0 3px var(--primary-light)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-color)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>

          {/* Mobile Search Button */}
          <button
            className="md:hidden p-2 rounded-lg transition-colors"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--surface)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Right Section */}
          <div className="flex items-center gap-2 lg:gap-4">
            {/* Help Button */}
            <button
              className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200"
              style={{
                color: 'var(--text-secondary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--surface)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              <HelpCircle className="w-5 h-5" />
              <span className="text-sm font-medium hidden xl:inline">Yardım</span>
            </button>

            {/* Notifications */}
            <button
              className="relative p-2.5 rounded-lg transition-all duration-200"
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--surface)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              <Bell className="w-5 h-5" />
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full border-2"
                style={{
                  backgroundColor: 'var(--negative-change)',
                  borderColor: 'var(--header-bg)',
                }}
              />
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200"
                style={{
                  backgroundColor: showUserMenu ? 'var(--surface)' : 'transparent',
                  color: 'var(--text-primary)',
                }}
                onMouseEnter={(e) => {
                  if (!showUserMenu) {
                    e.currentTarget.style.backgroundColor = 'var(--surface)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!showUserMenu) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'var(--primary)' }}
                >
                  <User className="w-5 h-5" style={{ color: 'var(--on-primary)' }} />
                </div>
                <div className="hidden lg:block text-left">
                  <p className="text-sm font-semibold leading-tight" style={{ color: 'var(--text-primary)' }}>
                    {user?.Name || user?.Email || 'Admin'}
                  </p>
                  <p className="text-xs leading-tight" style={{ color: 'var(--text-muted)' }}>
                    {user?.Email || user?.StoreName || 'Yönetici'}
                  </p>
                  {user?.StoreName && (
                    <p className="text-xs leading-tight mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                      {user.StoreName}
                    </p>
                  )}
                </div>
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowUserMenu(false)}
                  />
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-lg shadow-lg border z-20"
                    style={{
                      backgroundColor: 'var(--card-bg)',
                      borderColor: 'var(--card-border)',
                    }}
                  >
                    <div className="p-2">
                      <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--border-color)' }}>
                        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {user?.Name || 'Kullanıcı'}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {user?.Email || 'email@example.com'}
                        </p>
                        {user?.StoreName && (
                          <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                            {user.StoreName}
                          </p>
                        )}
                        {user?.StorePhone && (
                          <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                            {user.StorePhone}
                          </p>
                        )}
                      </div>
                      <div className="py-1">
                        <a
                          href="/settings/profile"
                          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors"
                          style={{ color: 'var(--text-secondary)' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'var(--surface)';
                            e.currentTarget.style.color = 'var(--text-primary)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = 'var(--text-secondary)';
                          }}
                        >
                          <User className="w-4 h-4" />
                          <span>Profil</span>
                        </a>
                        <a
                          href="/settings"
                          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors"
                          style={{ color: 'var(--text-secondary)' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'var(--surface)';
                            e.currentTarget.style.color = 'var(--text-primary)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = 'var(--text-secondary)';
                          }}
                        >
                          <HelpCircle className="w-4 h-4" />
                          <span>Ayarlar</span>
                        </a>
                        <div className="my-1 border-t" style={{ borderColor: 'var(--border-color)' }} />
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left"
                          style={{ color: 'var(--negative-change)' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'var(--danger-light)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Çıkış Yap</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6" style={{ backgroundColor: 'var(--background)' }}>
          {children}
        </main>
      </div>
    </div>
  );
}

// React.memo ile sarmala - children değiştiğinde render et
export default memo(Layout);

