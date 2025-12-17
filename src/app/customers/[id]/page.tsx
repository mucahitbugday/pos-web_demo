'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Layout from '@/components/Layout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { customerApi } from '@/services/customer';
import { CustomerDTO } from '@/types/models';
import { ArrowLeft, Save, Trash2, User, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import swal from '@/utils/swal';

export default function CustomerDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const customerId = params?.id ? Number(params.id) : null;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [customer, setCustomer] = useState<Partial<CustomerDTO>>({
    Name: '',
    Surname: '',
    CustomerType: '',
    CustomerGroup: '',
    Email: '',
    Phone: '',
    SecondaryPhone: '',
    Address: '',
    City: '',
    District: '',
    Country: '',
    PostalCode: '',
    Statu: true,
    Notes: '',
    TaxNumber: '',
    BirthDate: '',
    Gender: '',
    CompanyName: '',
    Website: '',
    DiscountRate: 0,
    PaymentTerms: '',
    ContactPerson: '',
    Tags: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (customerId && customerId > 0) {
      fetchCustomer();
    } else {
      // Yeni müşteri ekleme modu
      if (user) {
        setCustomer(prev => ({ ...prev, SessionUserID: user.id as any }));
      }
      setLoading(false);
    }
  }, [customerId, user]);

  const fetchCustomer = async () => {
    if (!customerId || customerId <= 0) return;
    
    setLoading(true);
    try {
      const response = await customerApi.getCustomerDetail(customerId);
      if (response.success && response.data) {
        setCustomer(response.data);
      } else {
        router.push('/customers');
      }
    } catch (error) {
      console.error('Müşteri yüklenirken hata oluştu:', error);
      router.push('/customers');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!customer.Name?.trim()) {
      newErrors.Name = 'Ad gereklidir';
    }

    if (!customer.Surname?.trim()) {
      newErrors.Surname = 'Soyad gereklidir';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      swal.warning('Form Hatası', 'Lütfen tüm zorunlu alanları doldurun');
      return;
    }

    setSaving(true);
    try {
      const response = await customerApi.saveCustomer(customer);
      await swal.showApiResponse(
        {
          success: response.success,
          title: response.title,
          message: response.message,
          type: response.type,
        },
        customerId && customerId > 0 ? 'Müşteri Güncellendi' : 'Müşteri Eklendi',
        'Müşteri başarıyla kaydedildi'
      );
      
      if (response.success) {
        router.push('/customers');
      }
    } catch (error) {
      await swal.error('Hata', 'Bir hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!customerId || customerId <= 0) return;

    const result = await swal.deleteConfirm(
      'Müşteriyi Sil',
      'Bu müşteriyi silmek istediğinize emin misiniz? Bu işlem geri alınamaz.'
    );

    if (!result.isConfirmed) {
      return;
    }

    try {
      const response = await customerApi.deleteCustomer(customerId);
      await swal.showApiResponse(
        {
          success: response.success,
          title: response.title,
          message: response.message,
          type: response.type,
        },
        'Müşteri Silindi',
        'Müşteri başarıyla silindi'
      );
      
      if (response.success) {
        router.push('/customers');
      }
    } catch (error) {
      await swal.error('Hata', 'Bir hata oluştu');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <LoadingSpinner size="lg" />
          <div style={{ color: 'var(--text-muted)' }}>Yükleniyor...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/customers')}
              className="p-2 rounded-lg transition-colors"
              style={{ 
                backgroundColor: 'var(--button-secondary)',
                color: 'var(--button-secondary-text)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--button-secondary)';
              }}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {customerId && customerId > 0 ? 'Müşteri Düzenle' : 'Yeni Müşteri'}
              </h1>
              <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {customerId && customerId > 0 ? 'Müşteri bilgilerini düzenleyin' : 'Yeni müşteri ekleyin'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {customerId && customerId > 0 && (
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{
                  backgroundColor: 'transparent',
                  color: 'var(--danger)',
                  borderColor: 'var(--danger)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--danger)';
                  e.currentTarget.style.color = '#ffffff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--danger)';
                }}
              >
                <Trash2 className="w-4 h-4" />
                Sil
              </button>
            )}
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: 'var(--button-bg)',
                color: 'var(--button-text)',
              }}
              onMouseEnter={(e) => {
                if (!saving) {
                  e.currentTarget.style.backgroundColor = 'var(--primary-hover)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--button-bg)';
              }}
            >
              <Save className="w-4 h-4" />
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div 
            className="rounded-lg border p-6 space-y-6"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
          >
            {/* Temel Bilgiler */}
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <User className="w-5 h-5" />
                Temel Bilgiler
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Ad <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={customer.Name || ''}
                    onChange={(e) => setCustomer({ ...customer, Name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
                    style={{
                      backgroundColor: 'var(--surface)',
                      color: 'var(--on-surface)',
                      borderColor: errors.Name ? 'var(--danger)' : 'var(--border-color)',
                      borderWidth: '1px',
                      borderStyle: 'solid',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = 'var(--primary)';
                      e.currentTarget.style.boxShadow = '0 0 0 3px var(--primary-light)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = errors.Name ? 'var(--danger)' : 'var(--border-color)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                  {errors.Name && (
                    <p className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--danger)' }}>
                      <AlertCircle className="w-3 h-3" />
                      {errors.Name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Soyad <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={customer.Surname || ''}
                    onChange={(e) => setCustomer({ ...customer, Surname: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
                    style={{
                      backgroundColor: 'var(--surface)',
                      color: 'var(--on-surface)',
                      borderColor: errors.Surname ? 'var(--danger)' : 'var(--border-color)',
                      borderWidth: '1px',
                      borderStyle: 'solid',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = 'var(--primary)';
                      e.currentTarget.style.boxShadow = '0 0 0 3px var(--primary-light)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = errors.Surname ? 'var(--danger)' : 'var(--border-color)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                  {errors.Surname && (
                    <p className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--danger)' }}>
                      <AlertCircle className="w-3 h-3" />
                      {errors.Surname}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Müşteri Tipi
                  </label>
                  <input
                    type="text"
                    value={customer.CustomerType || ''}
                    onChange={(e) => setCustomer({ ...customer, CustomerType: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Müşteri Grubu
                  </label>
                  <input
                    type="text"
                    value={customer.CustomerGroup || ''}
                    onChange={(e) => setCustomer({ ...customer, CustomerGroup: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Cinsiyet
                  </label>
                  <select
                    value={customer.Gender || ''}
                    onChange={(e) => setCustomer({ ...customer, Gender: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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
                  >
                    <option value="">Seçiniz</option>
                    <option value="male">Erkek</option>
                    <option value="female">Kadın</option>
                    <option value="other">Diğer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Doğum Tarihi
                  </label>
                  <input
                    type="date"
                    value={customer.BirthDate || ''}
                    onChange={(e) => setCustomer({ ...customer, BirthDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Durum
                  </label>
                  <select
                    value={customer.Statu ? 'true' : 'false'}
                    onChange={(e) => setCustomer({ ...customer, Statu: e.target.value === 'true' })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
                </div>
              </div>
            </div>

            {/* İletişim Bilgileri */}
            <div className="border-t pt-6" style={{ borderColor: 'var(--border-color)' }}>
              <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                İletişim Bilgileri
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Telefon
                  </label>
                  <input
                    type="tel"
                    value={customer.Phone || ''}
                    onChange={(e) => setCustomer({ ...customer, Phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    İkinci Telefon
                  </label>
                  <input
                    type="tel"
                    value={customer.SecondaryPhone || ''}
                    onChange={(e) => setCustomer({ ...customer, SecondaryPhone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    E-posta
                  </label>
                  <input
                    type="email"
                    value={customer.Email || ''}
                    onChange={(e) => setCustomer({ ...customer, Email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

            {/* Adres Bilgileri */}
            <div className="border-t pt-6" style={{ borderColor: 'var(--border-color)' }}>
              <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Adres Bilgileri
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Adres
                  </label>
                  <textarea
                    value={customer.Address || ''}
                    onChange={(e) => setCustomer({ ...customer, Address: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all resize-none"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    İl
                  </label>
                  <input
                    type="text"
                    value={customer.City || ''}
                    onChange={(e) => setCustomer({ ...customer, City: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    İlçe
                  </label>
                  <input
                    type="text"
                    value={customer.District || ''}
                    onChange={(e) => setCustomer({ ...customer, District: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Ülke
                  </label>
                  <input
                    type="text"
                    value={customer.Country || ''}
                    onChange={(e) => setCustomer({ ...customer, Country: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Posta Kodu
                  </label>
                  <input
                    type="text"
                    value={customer.PostalCode || ''}
                    onChange={(e) => setCustomer({ ...customer, PostalCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

            {/* Şirket Bilgileri */}
            <div className="border-t pt-6" style={{ borderColor: 'var(--border-color)' }}>
              <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Şirket Bilgileri
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Şirket Adı
                  </label>
                  <input
                    type="text"
                    value={customer.CompanyName || ''}
                    onChange={(e) => setCustomer({ ...customer, CompanyName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Web Sitesi
                  </label>
                  <input
                    type="url"
                    value={customer.Website || ''}
                    onChange={(e) => setCustomer({ ...customer, Website: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Vergi Numarası
                  </label>
                  <input
                    type="text"
                    value={customer.TaxNumber || ''}
                    onChange={(e) => setCustomer({ ...customer, TaxNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    İletişim Kişisi
                  </label>
                  <input
                    type="text"
                    value={customer.ContactPerson || ''}
                    onChange={(e) => setCustomer({ ...customer, ContactPerson: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

            {/* Fiyatlandırma */}
            <div className="border-t pt-6" style={{ borderColor: 'var(--border-color)' }}>
              <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Fiyatlandırma
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    İndirim Oranı (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={customer.DiscountRate || 0}
                    onChange={(e) => setCustomer({ ...customer, DiscountRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Ödeme Koşulları
                  </label>
                  <input
                    type="text"
                    value={customer.PaymentTerms || ''}
                    onChange={(e) => setCustomer({ ...customer, PaymentTerms: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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

            {/* Notlar ve Etiketler */}
            <div className="border-t pt-6" style={{ borderColor: 'var(--border-color)' }}>
              <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Notlar ve Etiketler
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Notlar
                  </label>
                  <textarea
                    value={customer.Notes || ''}
                    onChange={(e) => setCustomer({ ...customer, Notes: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all resize-none"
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

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Etiketler
                  </label>
                  <input
                    type="text"
                    value={customer.Tags || ''}
                    onChange={(e) => setCustomer({ ...customer, Tags: e.target.value })}
                    placeholder="Virgülle ayrılmış etiketler"
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all"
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
          </div>
        </form>
      </div>
    </Layout>
  );
}

