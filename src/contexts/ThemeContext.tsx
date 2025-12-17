'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_KEY = 'lorapos_theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  // İlk yüklemede localStorage'dan tema oku (SSR için)
  const getInitialTheme = (): Theme => {
    if (typeof window === 'undefined') return 'dark';
    
    const savedTheme = localStorage.getItem(THEME_KEY) as Theme;
    if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
      return savedTheme;
    }
    
    // Sistem tercihini kontrol et
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  };

  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // İlk yüklemede temayı hemen uygula (mounted olmadan önce)
    const initialTheme = getInitialTheme();
    
    // HTML elementine data-theme attribute ekle (CSS selector için)
    document.documentElement.setAttribute('data-theme', initialTheme);
    
    // CSS değişkenlerini hemen uygula
    if (initialTheme === 'light') {
      applyLightTheme();
    } else {
      applyDarkTheme();
    }
    
    setThemeState(initialTheme);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // Tema değiştiğinde localStorage'a kaydet ve CSS değişkenlerini güncelle
    localStorage.setItem(THEME_KEY, theme);
    
    // HTML elementine data-theme attribute ekle
    document.documentElement.setAttribute('data-theme', theme);
    
    // CSS değişkenlerini güncelle
    if (theme === 'light') {
      applyLightTheme();
    } else {
      applyDarkTheme();
    }
  }, [theme, mounted]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const toggleTheme = () => {
    setThemeState(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Light theme CSS değişkenlerini uygula
function applyLightTheme() {
  const root = document.documentElement;
  
  // Base colors - Light theme
  root.style.setProperty('--background', '#ffffff');
  root.style.setProperty('--surface', '#f8fafc');
  root.style.setProperty('--surface-variant', '#f1f5f9');
  root.style.setProperty('--foreground', '#0f172a');
  
  // Text Colors
  root.style.setProperty('--text-primary', '#0f172a');
  root.style.setProperty('--text-secondary', '#475569');
  root.style.setProperty('--text-muted', '#64748b');
  root.style.setProperty('--text-tertiary', '#94a3b8');
  root.style.setProperty('--on-surface', '#0f172a');
  root.style.setProperty('--on-background', '#0f172a');
  
  // Sidebar
  root.style.setProperty('--sidebar-bg', '#f8fafc');
  root.style.setProperty('--sidebar-border', 'rgba(0, 0, 0, 0.1)');
  root.style.setProperty('--sidebar-active', '#dbeafe');
  root.style.setProperty('--sidebar-active-text', '#3b82f6');
  root.style.setProperty('--sidebar-hover', '#f1f5f9');
  root.style.setProperty('--submenu-bg', 'rgba(248, 250, 252, 0.6)');
  root.style.setProperty('--submenu-hover', 'rgba(241, 245, 249, 0.8)');
  root.style.setProperty('--submenu-active-bg', '#dbeafe');
  root.style.setProperty('--submenu-active-text', '#3b82f6');
  
  // Header
  root.style.setProperty('--header-bg', 'rgba(248, 250, 252, 0.8)');
  root.style.setProperty('--header-border', 'rgba(0, 0, 0, 0.1)');
  root.style.setProperty('--logo-color', '#0f172a');
  
  // Cards
  root.style.setProperty('--card-bg', '#ffffff');
  root.style.setProperty('--card-border', 'rgba(0, 0, 0, 0.1)');
  root.style.setProperty('--card-content', '#0f172a');
  
  // Surface Colors
  root.style.setProperty('--surface-background', '#f8fafc');
  root.style.setProperty('--surface-border', 'rgba(0, 0, 0, 0.1)');
  root.style.setProperty('--surface-elevated', '#f1f5f9');
  
  // Button Colors
  root.style.setProperty('--button-secondary', '#f1f5f9');
  root.style.setProperty('--button-secondary-text', '#0f172a');
  
  // Borders
  root.style.setProperty('--border-color', 'rgba(0, 0, 0, 0.1)');
  
  // Shadows - Light mode optimized
  root.style.setProperty('--shadow-sm', '0 1px 2px 0 rgba(0, 0, 0, 0.05)');
  root.style.setProperty('--shadow', '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)');
  root.style.setProperty('--shadow-md', '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)');
  root.style.setProperty('--shadow-lg', '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)');
}

// Dark theme CSS değişkenlerini uygula
function applyDarkTheme() {
  const root = document.documentElement;
  
  // Base colors - Dark slate theme
  root.style.setProperty('--background', '#0f172a');
  root.style.setProperty('--surface', '#1e293b');
  root.style.setProperty('--surface-variant', '#334155');
  root.style.setProperty('--foreground', '#f1f5f9');
  
  // Text Colors
  root.style.setProperty('--text-primary', '#ffffff');
  root.style.setProperty('--text-secondary', '#cbd5e1');
  root.style.setProperty('--text-muted', '#94a3b8');
  root.style.setProperty('--text-tertiary', '#64748b');
  root.style.setProperty('--on-surface', '#f1f5f9');
  root.style.setProperty('--on-background', '#f1f5f9');
  
  // Sidebar
  root.style.setProperty('--sidebar-bg', '#1e293b');
  root.style.setProperty('--sidebar-border', 'rgba(255, 255, 255, 0.1)');
  root.style.setProperty('--sidebar-active', '#1e3a8a');
  root.style.setProperty('--sidebar-active-text', '#3b82f6');
  root.style.setProperty('--sidebar-hover', '#334155');
  root.style.setProperty('--submenu-bg', 'rgba(15, 23, 42, 0.6)');
  root.style.setProperty('--submenu-hover', 'rgba(51, 65, 85, 0.8)');
  root.style.setProperty('--submenu-active-bg', '#1e3a8a');
  root.style.setProperty('--submenu-active-text', '#60a5fa');
  
  // Header
  root.style.setProperty('--header-bg', 'rgba(30, 41, 59, 0.8)');
  root.style.setProperty('--header-border', 'rgba(255, 255, 255, 0.1)');
  root.style.setProperty('--logo-color', '#ffffff');
  
  // Cards
  root.style.setProperty('--card-bg', '#1e293b');
  root.style.setProperty('--card-border', 'rgba(255, 255, 255, 0.1)');
  root.style.setProperty('--card-content', '#f1f5f9');
  
  // Surface Colors
  root.style.setProperty('--surface-background', '#1e293b');
  root.style.setProperty('--surface-border', 'rgba(255, 255, 255, 0.1)');
  root.style.setProperty('--surface-elevated', '#334155');
  
  // Button Colors
  root.style.setProperty('--button-secondary', '#334155');
  root.style.setProperty('--button-secondary-text', '#f1f5f9');
  
  // Borders
  root.style.setProperty('--border-color', 'rgba(255, 255, 255, 0.1)');
  
  // Shadows - Dark mode optimized
  root.style.setProperty('--shadow-sm', '0 1px 2px 0 rgba(0, 0, 0, 0.3)');
  root.style.setProperty('--shadow', '0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -1px rgba(0, 0, 0, 0.3)');
  root.style.setProperty('--shadow-md', '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.3)');
  root.style.setProperty('--shadow-lg', '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.3)');
}

