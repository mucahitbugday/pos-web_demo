'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  BarChart3,
  Package,
  Users,
  Settings,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  FileText,
  TrendingUp,
  CreditCard,
  Store,
  UserCircle,
  Cog,
  Folder,
  Tag
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { tokenService } from '@/services/auth';
import { UserDTO } from '@/types/models';
import { helperApi, MenuItemResponse } from '@/services/helper';
import LoadingSpinner from '@/components/LoadingSpinner';

// Icon mapping - title'a göre icon seç
const getIconForTitle = (title: string): React.ComponentType<{ className?: string }> => {
  const titleLower = title.toLowerCase();

  if (titleLower.includes('dashboard') || titleLower.includes('anasayfa')) {
    return LayoutDashboard;
  }
  if (titleLower.includes('sipariş') || titleLower.includes('satış')) {
    return ShoppingCart;
  }
  if (titleLower.includes('ürün') || titleLower.includes('product')) {
    return Package;
  }
  if (titleLower.includes('müşteri') || titleLower.includes('customer') || titleLower.includes('kullanıcı')) {
    return Users;
  }
  if (titleLower.includes('rapor') || titleLower.includes('report')) {
    return BarChart3;
  }
  if (titleLower.includes('ayar') || titleLower.includes('setting')) {
    return Settings;
  }
  if (titleLower.includes('kategori') || titleLower.includes('category')) {
    return Folder;
  }
  if (titleLower.includes('marka') || titleLower.includes('brand')) {
    return Tag;
  }

  // Default icon
  return FileText;
};

// URL'den /admin prefix'ini kaldır
const normalizeUrl = (url: string | null): string | null => {
  if (!url) return null;
  return url.replace(/^\/admin/, '') || '/';
};

// Nested children'ı düzleştir ve aktif path'i kontrol et
const hasActiveChild = (item: MenuItemResponse, pathname: string): boolean => {
  const normalizedUrl = normalizeUrl(item.url);
  if (normalizedUrl && pathname === normalizedUrl) {
    return true;
  }

  if (item.children && item.children.length > 0) {
    return item.children.some(child => hasActiveChild(child, pathname));
  }

  return false;
};

// Recursive submenu component
function SubMenuItemComponent({
  item,
  pathname,
  level = 1,
  onMobileClose
}: {
  item: MenuItemResponse;
  pathname: string;
  level?: number;
  onMobileClose: () => void;
}) {
  const normalizedUrl = normalizeUrl(item.url);
  const isActive = normalizedUrl && pathname === normalizedUrl;
  const hasChildren = item.children && item.children.length > 0;
  const [isOpen, setIsOpen] = useState(hasActiveChild(item, pathname));

  // Sort children by order
  const sortedChildren = hasChildren
    ? [...item.children].sort((a, b) => a.order - b.order)
    : [];

  if (!normalizedUrl && !hasChildren) {
    return null;
  }

  return (
    <div>
      {normalizedUrl ? (
        <Link
          href={normalizedUrl}
          onClick={onMobileClose}
          className="flex items-center px-4 py-2.5 rounded-md text-sm transition-all duration-200 relative group"
          style={{
            backgroundColor: isActive ? 'var(--submenu-active-bg)' : 'transparent',
            color: isActive ? 'var(--submenu-active-text)' : 'var(--text-muted)',
            fontWeight: isActive ? '600' : '500',
            paddingLeft: `${12 + (level * 12)}px`,
          }}
          onMouseEnter={(e) => {
            if (!isActive) {
              e.currentTarget.style.backgroundColor = 'var(--submenu-hover)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isActive) {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--text-muted)';
            }
          }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full mr-3 transition-all"
            style={{
              backgroundColor: isActive ? 'var(--primary)' : 'var(--text-muted)',
              opacity: isActive ? 1 : 0.5,
            }}
          />
          <span>{item.title}</span>
          {isActive && (
            <div
              className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-6 rounded-r-full"
              style={{ backgroundColor: 'var(--primary)' }}
            />
          )}
        </Link>
      ) : (
        <div
          className="flex items-center px-4 py-2.5 rounded-md text-sm transition-all duration-200 cursor-pointer"
          style={{
            color: 'var(--text-muted)',
            paddingLeft: `${12 + (level * 12)}px`,
          }}
          onClick={() => setIsOpen(!isOpen)}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--submenu-hover)';
            e.currentTarget.style.color = 'var(--text-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-muted)';
          }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full mr-3 transition-all"
            style={{
              backgroundColor: 'var(--text-muted)',
              opacity: 0.5,
            }}
          />
          <span className="flex-1">{item.title}</span>
          {hasChildren && (
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            />
          )}
        </div>
      )}

      {/* Nested children */}
      {hasChildren && (
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100 mt-1' : 'max-h-0 opacity-0'
            }`}
        >
          <div
            className="px-2 pt-2 pb-2 space-y-0.5 rounded-lg"
            style={{
              backgroundColor: 'var(--submenu-bg)',
            }}
          >
            {sortedChildren.map((child) => (
              <SubMenuItemComponent
                key={child.id}
                item={child}
                pathname={pathname}
                level={level + 1}
                onMobileClose={onMobileClose}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItemComponent({
  item,
  pathname,
  isOpen,
  onToggle,
  onMobileClose
}: {
  item: MenuItemResponse;
  pathname: string;
  isOpen: boolean;
  onToggle: () => void;
  onMobileClose: () => void;
}) {
  const normalizedUrl = normalizeUrl(item.url);
  const hasChildren = item.children && item.children.length > 0;
  const isActive = normalizedUrl && pathname === normalizedUrl;
  const isSubmenuActive = hasActiveChild(item, pathname);
  const Icon = getIconForTitle(item.title);

  // Sort children by order
  const sortedChildren = hasChildren
    ? [...item.children].sort((a, b) => a.order - b.order)
    : [];

  if (!normalizedUrl && !hasChildren) {
    return null;
  }

  return (
    <div>
      {normalizedUrl ? (
        <Link
          href={normalizedUrl}
          onClick={onMobileClose}
          className="flex items-center px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-200 relative group"
          style={{
            backgroundColor: isActive ? 'var(--sidebar-active)' : 'transparent',
            color: isActive ? 'var(--sidebar-active-text)' : 'var(--text-secondary)',
            fontWeight: isActive ? '600' : '500',
          }}
          onMouseEnter={(e) => {
            if (!isActive) {
              e.currentTarget.style.backgroundColor = 'var(--sidebar-hover)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isActive) {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }
          }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center mr-3 flex-shrink-0 transition-colors"
            style={{
              backgroundColor: isActive ? 'var(--primary)' : 'var(--surface-variant)',
              color: isActive ? 'var(--on-primary)' : 'var(--text-muted)',
            }}
          >
            <Icon className="w-4.5 h-4.5 flex-shrink-0" />
          </div>
          <span className="text-sm font-medium">{item.title}</span>
          {(isActive || isSubmenuActive || isOpen) && (
            <div
              className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-6 rounded-r-full"
              style={{ backgroundColor: 'var(--primary)' }}
            />
          )}
        </Link>
      ) : (
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-200 relative group"
          style={{
            backgroundColor: isSubmenuActive ? 'var(--sidebar-active)' : 'transparent',
            color: isSubmenuActive ? 'var(--sidebar-active-text)' : 'var(--text-secondary)',
            fontWeight: isSubmenuActive ? '600' : '500',
          }}
          onMouseEnter={(e) => {
            if (!isSubmenuActive) {
              e.currentTarget.style.backgroundColor = 'var(--sidebar-hover)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isSubmenuActive) {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }
          }}
        >
          <div className="flex items-center flex-1 min-w-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center mr-3 flex-shrink-0 transition-colors"
              style={{
                backgroundColor: isSubmenuActive ? 'var(--primary)' : 'var(--surface-variant)',
                color: isSubmenuActive ? 'var(--on-primary)' : 'var(--text-muted)',
              }}
            >
              <Icon className="w-4.5 h-4.5 flex-shrink-0" />
            </div>
            <span className="text-sm font-medium">{item.title}</span>
          </div>
          <div className="flex items-center gap-2">
            {hasChildren && (
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
              />
            )}
          </div>
          {(isSubmenuActive || isOpen) && (
            <div
              className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-6 rounded-r-full"
              style={{ backgroundColor: 'var(--primary)' }}
            />
          )}
        </button>
      )}

      {/* Submenu */}
      {hasChildren && (
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100 mt-1' : 'max-h-0 opacity-0'
            }`}
        >
          <div
            className="px-4 pt-2 pb-2 space-y-0.5 rounded-lg"
            style={{
              backgroundColor: 'var(--submenu-bg)',
            }}
          >
            {sortedChildren.map((child) => (
              <SubMenuItemComponent
                key={child.id}
                item={child}
                pathname={pathname}
                level={1}
                onMobileClose={onMobileClose}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function UserInfo() {
  // Hydration mismatch'i önlemek için başlangıçta null
  const [user, setUser] = useState<UserDTO | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const loadUserFromCookie = () => {
      const cookieUser = tokenService.getUser();
      if (cookieUser) {
        setUser(cookieUser as UserDTO);
      }
    };

    loadUserFromCookie();

    // Cookie değişikliklerini dinle (daha uzun aralıklarla - gereksiz kontrolleri önlemek için)
    const interval = setInterval(loadUserFromCookie, 10000); // 10 saniyede bir kontrol et

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-3 mb-3">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: 'var(--primary)' }}
      >
        <UserCircle className="w-5 h-5" style={{ color: 'var(--on-primary)' }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
          {user?.Name || 'Kullanıcı'}
        </p>
        <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
          {user?.Email || 'email@example.com'}
        </p>
        {user?.StoreName && (
          <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
            {user.StoreName}
          </p>
        )}
      </div>
    </div>
  );
}

function Sidebar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({});

  // Fetch menu list from API - Sadece bir kez yükle (component mount olduğunda)
  // useRef ile çift yüklemeyi önle
  const fetchingMenuRef = React.useRef(false);
  const menuLoadedRef = React.useRef(false);

  useEffect(() => {
    // Eğer menü zaten yüklenmişse tekrar yükleme
    if (menuLoadedRef.current || fetchingMenuRef.current) {
      console.log('⚠️ [SIDEBAR] Menu zaten yüklenmiş veya yükleniyor, yeni istek atılmadı');
      setLoading(false);
      return;
    }

    fetchingMenuRef.current = true;
    const fetchMenuList = async () => {
      try {
        console.log('📡 [SIDEBAR] Menu listesi API çağrısı başlatıldı');
        const response = await helperApi.getMenuList();
        if (response.success && response.data) {
          // Sort by order
          const sorted = [...response.data].sort((a, b) => a.order - b.order);
          setMenuItems(sorted);
          menuLoadedRef.current = true;

          // Initialize open submenus based on active path
          const initialOpen: Record<string, boolean> = {};
          sorted.forEach(item => {
            if (item.children && item.children.length > 0) {
              const hasActive = hasActiveChild(item, pathname);
              if (hasActive) {
                initialOpen[item.id] = true;
              }
            }
          });
          setOpenSubmenus(initialOpen);
        } else {
          // API'den menü gelmezse boş liste
          setMenuItems([]);
        }
      } catch (error) {
        console.error('Menü listesi yüklenirken hata oluştu:', error);
        setMenuItems([]);
      } finally {
        setLoading(false);
        fetchingMenuRef.current = false;
      }
    };

    fetchMenuList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Sadece component mount olduğunda bir kez yükle

  // Pathname değiştiğinde aktif submenu'leri açık tut
  useEffect(() => {
    if (menuItems.length === 0) return;

    setOpenSubmenus(prev => {
      const newOpenSubmenus: Record<string, boolean> = { ...prev };
      menuItems.forEach(item => {
        if (item.children && item.children.length > 0) {
          const hasActive = hasActiveChild(item, pathname);
          if (hasActive) {
            newOpenSubmenus[item.id] = true;
          }
        }
      });
      return newOpenSubmenus;
    });
  }, [pathname, menuItems]);

  const toggleSubmenu = (itemId: string) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 rounded-lg shadow-lg backdrop-blur-sm"
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--sidebar-border)',
          borderWidth: '1px',
          borderStyle: 'solid',
          color: 'var(--text-primary)'
        }}
        aria-label="Toggle menu"
      >
        {isMobileMenuOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <Menu className="w-5 h-5" />
        )}
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-72 lg:w-72 border-r
          transform transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          shadow-xl lg:shadow-none
        `}
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--sidebar-border)',
        }}
        onClick={(e) => {
          // Prevent closing when clicking inside sidebar on mobile
          e.stopPropagation();
        }}
      >
        <div className="flex flex-col h-full">
          {/* Logo Section - More Corporate */}
          <div
            className="flex items-center h-20 px-4 lg:px-6 border-b"
            style={{
              borderColor: 'var(--sidebar-border)',
              backgroundColor: 'var(--sidebar-bg)',
            }}
          >
            <div className="flex items-center gap-3 w-full">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                <Store className="w-6 h-6" style={{ color: 'var(--on-primary)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-bold leading-tight truncate" style={{ color: 'var(--logo-color)' }}>
                  LoraPOS
                </h1>
                <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                  Yönetim Paneli
                </p>
              </div>
              {/* Close button for mobile */}
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="lg:hidden p-1.5 rounded-md transition-colors"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--sidebar-hover)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--text-muted)';
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Menu */}
          <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner size="md" />
              </div>
            ) : menuItems.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Menü bulunamadı
                </p>
              </div>
            ) : (
              menuItems.map((item) => (
                <MenuItemComponent
                  key={item.id}
                  item={item}
                  pathname={pathname}
                  isOpen={openSubmenus[item.id] || false}
                  onToggle={() => toggleSubmenu(item.id)}
                  onMobileClose={() => setIsMobileMenuOpen(false)}
                />
              ))
            )}
          </nav>

          {/* Footer - More Corporate */}
          <div
            className="p-4 border-t"
            style={{
              borderColor: 'var(--sidebar-border)',
              backgroundColor: 'var(--sidebar-bg)',
            }}
          >
            <UserInfo />
            <p className="text-xs text-center pt-2 border-t" style={{
              color: 'var(--text-muted)',
              borderColor: 'var(--border-color)'
            }}>
              © 2024 LoraPOS. Tüm hakları saklıdır.
            </p>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-30 transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}

// React.memo ile sarmala - pathname değiştiğinde sadece pathname prop'u değişirse render et
export default React.memo(Sidebar);
