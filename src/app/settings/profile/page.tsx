'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import { User, Save, X, Mail, Building2, MapPin, Phone, Globe, Image as ImageIcon, Lock } from 'lucide-react';
import { tokenService } from '@/services/auth';
import { userApi } from '@/services/user';
import { UserDTO } from '@/types/models';
import swal from '@/utils/swal';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<UserDTO>(new UserDTO());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPasswordSection, setShowPasswordSection] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    setLoading(true);
    try {
      // Önce cookie'den yükle
      const cookieUser = tokenService.getUser();
      if (cookieUser) {
        setUser(cookieUser);
      }

      // API'den güncel bilgileri çek
      const response = await userApi.getUserInfo();
      if (response.status && response.data) {
        setUser(response.data);
        // Cookie'yi güncelle
        console.log('📝 [PROFILE PAGE] setTokens çağrılıyor - Profil yüklendi');
        tokenService.setTokens(
          tokenService.getToken() || '',
          tokenService.getRefreshToken() || '',
          response.data
        );
      }
    } catch (error) {
      console.error('Profil yüklenirken hata oluştu:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!user.Name?.trim()) {
      newErrors.Name = 'Ad gereklidir';
    }

    if (!user.Email?.trim()) {
      newErrors.Email = 'Email gereklidir';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.Email)) {
      newErrors.Email = 'Geçerli bir email adresi girin';
    }

    if (showPasswordSection) {
      if (user.Password && user.Password.length < 6) {
        newErrors.Password = 'Şifre en az 6 karakter olmalıdır';
      }
      if (user.Password && user.Password !== user.ConfirmPassword) {
        newErrors.ConfirmPassword = 'Şifreler eşleşmiyor';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      swal.warning('Form Hatası', 'Lütfen tüm zorunlu alanları doğru şekilde doldurun');
      return;
    }

    setSaving(true);
    try {
      // Şifre bölümü açık değilse şifre alanlarını gönderme
      const updateData = { ...user };
      if (!showPasswordSection || !user.Password) {
        delete updateData.Password;
        delete updateData.ConfirmPassword;
      }

      const response = await userApi.updateProfile(updateData);
      await swal.showApiResponse(
        {
          success: response.status,
          title: response.title,
          message: response.message,
          type: response.type,
        },
        'Profil Güncellendi',
        'Profil başarıyla güncellendi'
      );

      if (response.status && response.data) {
        // Cookie'yi güncelle
        console.log('📝 [PROFILE PAGE] setTokens çağrılıyor - Profil güncellendi');
        tokenService.setTokens(
          tokenService.getToken() || '',
          tokenService.getRefreshToken() || '',
          response.data
        );
        // Sayfayı yenile
        window.location.reload();
      }
    } catch (error) {
      await swal.error('Hata', 'Bir hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof UserDTO, value: any) => {
    setUser(prev => ({ ...prev, [field]: value }));
    // Hata varsa temizle
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Profil</h1>
          <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
            Profil bilgilerinizi düzenleyin
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Kişisel Bilgiler */}
          <div
            className="rounded-lg border p-6"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'var(--primary-light)' }}
              >
                <User className="w-5 h-5" style={{ color: 'var(--primary)' }} />
              </div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Kişisel Bilgiler
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Ad */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  Ad <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={user.Name || ''}
                  onChange={(e) => handleChange('Name', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
                  style={{
                    backgroundColor: 'var(--surface)',
                    color: 'var(--on-surface)',
                    borderColor: errors.Name ? 'var(--negative-change)' : 'var(--border-color)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'var(--primary)';
                    e.currentTarget.style.boxShadow = '0 0 0 3px var(--primary-light)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = errors.Name ? 'var(--negative-change)' : 'var(--border-color)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
                {errors.Name && (
                  <p className="text-xs mt-1" style={{ color: 'var(--negative-change)' }}>
                    {errors.Name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={user.Email || ''}
                  onChange={(e) => handleChange('Email', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
                  style={{
                    backgroundColor: 'var(--surface)',
                    color: 'var(--on-surface)',
                    borderColor: errors.Email ? 'var(--negative-change)' : 'var(--border-color)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'var(--primary)';
                    e.currentTarget.style.boxShadow = '0 0 0 3px var(--primary-light)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = errors.Email ? 'var(--negative-change)' : 'var(--border-color)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
                {errors.Email && (
                  <p className="text-xs mt-1" style={{ color: 'var(--negative-change)' }}>
                    {errors.Email}
                  </p>
                )}
              </div>

              {/* Kullanıcı Resmi URL */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  <ImageIcon className="w-4 h-4 inline mr-1" />
                  Profil Resmi URL
                </label>
                <input
                  type="url"
                  value={user.UserImgURL || ''}
                  onChange={(e) => handleChange('UserImgURL', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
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
          </div>

          {/* Mağaza Bilgileri */}
          <div
            className="rounded-lg border p-6"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'var(--primary-light)' }}
              >
                <Building2 className="w-5 h-5" style={{ color: 'var(--primary)' }} />
              </div>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Mağaza Bilgileri
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Mağaza Adı */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  <Building2 className="w-4 h-4 inline mr-1" />
                  Mağaza Adı
                </label>
                <input
                  type="text"
                  value={user.StoreName || ''}
                  onChange={(e) => handleChange('StoreName', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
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

              {/* Mağaza Telefonu */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  <Phone className="w-4 h-4 inline mr-1" />
                  Mağaza Telefonu
                </label>
                <input
                  type="tel"
                  value={user.StorePhone || ''}
                  onChange={(e) => handleChange('StorePhone', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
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

              {/* Mağaza Adresi */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Mağaza Adresi
                </label>
                <textarea
                  value={user.StoreAddress || ''}
                  onChange={(e) => handleChange('StoreAddress', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all resize-none"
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

              {/* Mağaza Web Sitesi */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  <Globe className="w-4 h-4 inline mr-1" />
                  Mağaza Web Sitesi
                </label>
                <input
                  type="url"
                  value={user.StoreWebsite || ''}
                  onChange={(e) => handleChange('StoreWebsite', e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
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
          </div>

          {/* Şifre Değiştirme */}
          <div
            className="rounded-lg border p-6"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: 'var(--primary-light)' }}
                >
                  <Lock className="w-5 h-5" style={{ color: 'var(--primary)' }} />
                </div>
                <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Şifre Değiştir
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPasswordSection(!showPasswordSection);
                  if (showPasswordSection) {
                    handleChange('Password', '');
                    handleChange('ConfirmPassword', '');
                  }
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{
                  backgroundColor: showPasswordSection ? 'var(--surface)' : 'var(--primary-light)',
                  color: showPasswordSection ? 'var(--text-primary)' : 'var(--primary)',
                }}
              >
                {showPasswordSection ? 'İptal' : 'Şifre Değiştir'}
              </button>
            </div>

            {showPasswordSection && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Yeni Şifre */}
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Yeni Şifre
                  </label>
                  <input
                    type="password"
                    value={user.Password || ''}
                    onChange={(e) => handleChange('Password', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
                    style={{
                      backgroundColor: 'var(--surface)',
                      color: 'var(--on-surface)',
                      borderColor: errors.Password ? 'var(--negative-change)' : 'var(--border-color)',
                      borderWidth: '1px',
                      borderStyle: 'solid',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = 'var(--primary)';
                      e.currentTarget.style.boxShadow = '0 0 0 3px var(--primary-light)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = errors.Password ? 'var(--negative-change)' : 'var(--border-color)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                  {errors.Password && (
                    <p className="text-xs mt-1" style={{ color: 'var(--negative-change)' }}>
                      {errors.Password}
                    </p>
                  )}
                </div>

                {/* Şifre Onay */}
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Şifre Onay
                  </label>
                  <input
                    type="password"
                    value={user.ConfirmPassword || ''}
                    onChange={(e) => handleChange('ConfirmPassword', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
                    style={{
                      backgroundColor: 'var(--surface)',
                      color: 'var(--on-surface)',
                      borderColor: errors.ConfirmPassword ? 'var(--negative-change)' : 'var(--border-color)',
                      borderWidth: '1px',
                      borderStyle: 'solid',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = 'var(--primary)';
                      e.currentTarget.style.boxShadow = '0 0 0 3px var(--primary-light)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = errors.ConfirmPassword ? 'var(--negative-change)' : 'var(--border-color)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                  {errors.ConfirmPassword && (
                    <p className="text-xs mt-1" style={{ color: 'var(--negative-change)' }}>
                      {errors.ConfirmPassword}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
              style={{
                backgroundColor: 'var(--surface)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--border-color)',
                borderWidth: '1px',
                borderStyle: 'solid',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--surface)';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              <X className="w-4 h-4 inline mr-2" />
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center"
              style={{
                backgroundColor: saving ? 'var(--text-muted)' : 'var(--primary)',
                color: 'var(--on-primary)',
              }}
            >
              {saving ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span className="ml-2">Kaydediliyor...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 inline mr-2" />
                  Kaydet
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
