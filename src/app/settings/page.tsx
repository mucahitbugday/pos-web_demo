'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import { useTheme } from '@/contexts/ThemeContext';
import { Moon, Sun, Palette } from 'lucide-react';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Ayarlar</h1>
          <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>Sistem ayarları ve konfigürasyon</p>
        </div>
        
        {/* Tema Ayarları */}
        <div 
          className="rounded-lg border p-6"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Palette className="w-5 h-5" style={{ color: 'var(--primary)' }} />
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Tema</h2>
          </div>
          
          <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
            Uygulamanın görünümünü seçin
          </p>

          <div className="grid grid-cols-2 gap-4">
            {/* Koyu Tema */}
            <button
              onClick={() => setTheme('dark')}
              className={`p-4 rounded-lg border-2 transition-all ${
                theme === 'dark' ? 'ring-2' : ''
              }`}
              style={{
                backgroundColor: theme === 'dark' ? 'var(--primary-light)' : 'var(--surface)',
                borderColor: theme === 'dark' ? 'var(--primary)' : 'var(--border-color)',
                ringColor: theme === 'dark' ? 'var(--primary)' : 'transparent',
              }}
              onMouseEnter={(e) => {
                if (theme !== 'dark') {
                  e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                }
              }}
              onMouseLeave={(e) => {
                if (theme !== 'dark') {
                  e.currentTarget.style.backgroundColor = 'var(--surface)';
                }
              }}
            >
              <div className="flex flex-col items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: '#1e293b',
                    border: '2px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <Moon className="w-6 h-6" style={{ color: '#3b82f6' }} />
                </div>
                <div className="text-center">
                  <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Koyu</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Dark Mode</p>
                </div>
                {theme === 'dark' && (
                  <div 
                    className="w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'var(--primary)' }}
                  >
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--on-primary)' }} />
                  </div>
                )}
              </div>
            </button>

            {/* Açık Tema */}
            <button
              onClick={() => setTheme('light')}
              className={`p-4 rounded-lg border-2 transition-all ${
                theme === 'light' ? 'ring-2' : ''
              }`}
              style={{
                backgroundColor: theme === 'light' ? 'var(--primary-light)' : 'var(--surface)',
                borderColor: theme === 'light' ? 'var(--primary)' : 'var(--border-color)',
                ringColor: theme === 'light' ? 'var(--primary)' : 'transparent',
              }}
              onMouseEnter={(e) => {
                if (theme !== 'light') {
                  e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                }
              }}
              onMouseLeave={(e) => {
                if (theme !== 'light') {
                  e.currentTarget.style.backgroundColor = 'var(--surface)';
                }
              }}
            >
              <div className="flex flex-col items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: '#ffffff',
                    border: '2px solid rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <Sun className="w-6 h-6" style={{ color: '#f59e0b' }} />
                </div>
                <div className="text-center">
                  <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Açık</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Light Mode</p>
                </div>
                {theme === 'light' && (
                  <div 
                    className="w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'var(--primary)' }}
                  >
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--on-primary)' }} />
                  </div>
                )}
              </div>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

