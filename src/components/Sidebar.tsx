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
  Cog
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface SubMenuItem {
  name: string;
  href: string;
}

interface MenuItem {
  name: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  submenu?: SubMenuItem[];
  badge?: string;
}

const menuItems: MenuItem[] = [
  { 
    name: 'Dashboard', 
    href: '/', 
    icon: LayoutDashboard 
  },
  { 
    name: 'Satışlar', 
    href: '/sales', 
    icon: ShoppingCart,
    submenu: [
      { name: 'Tüm Satışlar', href: '/sales' },
      { name: 'Yeni Satış', href: '/sales/new' },
      { name: 'İade İşlemleri', href: '/sales/refunds' },
    ]
  },
  { 
    name: 'Raporlar', 
    icon: BarChart3,
    submenu: [
      { name: 'Satış Raporları', href: '/reports/sales' },
      { name: 'Gelir Raporları', href: '/reports/revenue' },
      { name: 'Ürün Raporları', href: '/reports/products' },
      { name: 'Müşteri Raporları', href: '/reports/customers' },
    ]
  },
  { 
    name: 'Ürünler', 
    icon: Package,
    submenu: [
      { name: 'Ürün Listesi', href: '/products' },
      { name: 'Kategoriler', href: '/products/categories' },
      { name: 'Stok Takibi', href: '/products/stock' },
    ]
  },
  { 
    name: 'Müşteriler', 
    href: '/customers', 
    icon: Users 
  },
  { 
    name: 'Ayarlar', 
    icon: Settings,
    submenu: [
      { name: 'Genel Ayarlar', href: '/settings' },
      { name: 'Kullanıcılar', href: '/settings/users' },
      { name: 'Ödeme Yöntemleri', href: '/settings/payment' },
    ]
  },
];

function MenuItemComponent({ 
  item, 
  pathname, 
  isOpen, 
  onToggle, 
  onMobileClose 
}: { 
  item: MenuItem; 
  pathname: string; 
  isOpen: boolean; 
  onToggle: () => void;
  onMobileClose: () => void;
}) {
  const Icon = item.icon;
  const hasSubmenu = item.submenu && item.submenu.length > 0;
  const isActive = item.href ? pathname === item.href : false;
  const isSubmenuActive = hasSubmenu && item.submenu?.some(sub => pathname === sub.href);

  const handleClick = (e: React.MouseEvent) => {
    if (hasSubmenu) {
      e.preventDefault();
      onToggle();
    } else {
      onMobileClose();
    }
  };

  return (
    <div>
      {item.href && !hasSubmenu ? (
        <Link
          href={item.href}
          onClick={onMobileClose}
          className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 group relative"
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
          <div className="flex items-center flex-1">
            <div 
              className="p-1.5 rounded-md mr-2.5 transition-colors"
              style={{
                backgroundColor: isActive ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
              }}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
            </div>
            <span className="text-sm font-medium">{item.name}</span>
          </div>
          {item.badge && (
            <span 
              className="ml-2 px-2 py-0.5 text-xs rounded-full font-semibold"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--on-primary)',
              }}
            >
              {item.badge}
            </span>
          )}
          {isActive && (
            <div 
              className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-6 rounded-r-full"
              style={{ backgroundColor: 'var(--primary)' }}
            />
          )}
        </Link>
      ) : (
        <button
          onClick={handleClick}
          className="w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 group relative"
          style={{
            backgroundColor: (isActive || isSubmenuActive || isOpen) ? 'var(--sidebar-active)' : 'transparent',
            color: (isActive || isSubmenuActive || isOpen) ? 'var(--sidebar-active-text)' : 'var(--text-secondary)',
            fontWeight: (isActive || isSubmenuActive || isOpen) ? '600' : '500',
          }}
          onMouseEnter={(e) => {
            if (!isActive && !isSubmenuActive && !isOpen) {
              e.currentTarget.style.backgroundColor = 'var(--sidebar-hover)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isActive && !isSubmenuActive && !isOpen) {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }
          }}
        >
          <div className="flex items-center flex-1">
            <div 
              className="p-1.5 rounded-md mr-2.5 transition-colors"
              style={{
                backgroundColor: (isActive || isSubmenuActive || isOpen) ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
              }}
            >
              <Icon className="w-4.5 h-4.5 flex-shrink-0" />
            </div>
            <span className="text-sm font-medium">{item.name}</span>
          </div>
          <div className="flex items-center gap-2">
            {hasSubmenu && (
              <ChevronDown 
                className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
              />
            )}
            {item.badge && (
              <span 
                className="px-2 py-0.5 text-xs rounded-full font-semibold"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--on-primary)',
                }}
              >
                {item.badge}
              </span>
            )}
          </div>
          {(isActive || isSubmenuActive || isOpen) && (
            <div 
              className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-6 rounded-r-full"
              style={{ backgroundColor: 'var(--primary)' }}
            />
          )}
        </button>
      )}

      {/* Submenu */}
      {hasSubmenu && (
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            isOpen ? 'max-h-96 opacity-100 mt-1' : 'max-h-0 opacity-0'
          }`}
        >
          <div 
            className="px-4 pt-2 pb-2 space-y-0.5 rounded-lg"
            style={{ 
              backgroundColor: 'var(--submenu-bg)',
            }}
          >
            {item.submenu?.map((subItem) => {
              const isSubActive = pathname === subItem.href;
              return (
                <Link
                  key={subItem.href}
                  href={subItem.href}
                  onClick={onMobileClose}
                  className="flex items-center px-4 py-2.5 rounded-md text-sm transition-all duration-200 relative group"
                  style={{
                    backgroundColor: isSubActive ? 'var(--submenu-active-bg)' : 'transparent',
                    color: isSubActive ? 'var(--submenu-active-text)' : 'var(--text-muted)',
                    fontWeight: isSubActive ? '600' : '500',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubActive) {
                      e.currentTarget.style.backgroundColor = 'var(--submenu-hover)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSubActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = 'var(--text-muted)';
                    }
                  }}
                >
                  <div 
                    className="w-1.5 h-1.5 rounded-full mr-3 transition-all"
                    style={{
                      backgroundColor: isSubActive ? 'var(--primary)' : 'var(--text-muted)',
                      opacity: isSubActive ? 1 : 0.5,
                    }}
                  />
                  <span>{subItem.name}</span>
                  {isSubActive && (
                    <div 
                      className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-6 rounded-r-full"
                      style={{ backgroundColor: 'var(--primary)' }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function UserInfo() {
  const { user } = useAuth();
  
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
          {user?.name || 'Kullanıcı'}
        </p>
        <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
          {user?.email || 'email@example.com'}
        </p>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Initialize open submenus based on active path
  const getInitialOpenSubmenus = () => {
    const open: Record<string, boolean> = {};
    menuItems.forEach(item => {
      if (item.submenu) {
        const hasActiveSubmenu = item.submenu.some(sub => pathname === sub.href);
        if (hasActiveSubmenu) {
          open[item.name] = true;
        }
      }
    });
    return open;
  };

  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>(getInitialOpenSubmenus());

  // Pathname değiştiğinde aktif submenu'leri açık tut
  useEffect(() => {
    setOpenSubmenus(prev => {
      const newOpenSubmenus: Record<string, boolean> = { ...prev };
      menuItems.forEach(item => {
        if (item.submenu) {
          const hasActiveSubmenu = item.submenu.some(sub => pathname === sub.href);
          if (hasActiveSubmenu) {
            // Aktif submenu varsa açık tut
            newOpenSubmenus[item.name] = true;
          }
          // Eğer daha önce açıksa ve hala açık tutulması gerekiyorsa, açık kalsın
          // (Kullanıcı manuel kapatmadığı sürece açık kalır)
        }
      });
      return newOpenSubmenus;
    });
  }, [pathname]);

  const toggleSubmenu = (itemName: string) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [itemName]: !prev[itemName]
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
            {menuItems.map((item) => (
              <MenuItemComponent
                key={item.name}
                item={item}
                pathname={pathname}
                isOpen={openSubmenus[item.name] || false}
                onToggle={() => toggleSubmenu(item.name)}
                onMobileClose={() => setIsMobileMenuOpen(false)}
              />
            ))}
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

