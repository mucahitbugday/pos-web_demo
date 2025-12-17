'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Layout from '@/components/Layout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { productApi } from '@/services/product';
import { ProductDTO } from '@/types/models';
import { ArrowLeft, Save, Trash2, Package, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import swal from '@/utils/swal';

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const productId = params?.id ? Number(params.id) : null;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [product, setProduct] = useState<Partial<ProductDTO>>({
    ProductName: '',
    ProductPrice: undefined,
    ProductCost: undefined,
    ProductStock: undefined,
    ProductMinStock: undefined,
    ProductCategory: '',
    ProductBarcode: '',
    ProductDescription: '',
    ProductUnit: 'piece',
    Statu: true,
    Supplier: '',
    Brand: '',
    SKU: '',
    Weight: undefined,
    Dimensions: '',
    ExpiryDate: '',
    Location: '',
    TaxRate: undefined,
    Tags: '',
    ImageURL: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (productId) {
      fetchProduct();
    } else {
      // Yeni ürün ekleme modu
      if (user) {
        setProduct(prev => ({ ...prev, SessionUserID: user.id as any }));
      }
      setLoading(false);
    }
  }, [productId, user]);

  const fetchProduct = async () => {
    if (!productId) return;
    
    setLoading(true);
    try {
      const response = await productApi.getProductDetail(productId);
      if (response.success && response.data) {
        setProduct(response.data);
      } else {
        router.push('/products');
      }
    } catch (error) {
      console.error('Ürün yüklenirken hata oluştu:', error);
      router.push('/products');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!product.ProductName?.trim()) {
      newErrors.ProductName = 'Ürün adı gereklidir';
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
      const response = await productApi.saveProduct(product);
      if (response.success) {
        // Backend'den gelen mesaj ve title'ı kullan
        const title = response.title || (productId ? 'Ürün Güncellendi' : 'Ürün Eklendi');
        const message = response.message || 'Ürün başarıyla kaydedildi';
        
        // Type'a göre doğru alert göster
        if (response.type === 'success') {
          await swal.success(title, message);
        } else if (response.type === 'warning') {
          await swal.warning(title, message);
        } else if (response.type === 'error') {
          await swal.error(title, message);
        } else {
          await swal.success(title, message);
        }
        
        router.push('/products');
      } else {
        const title = response.title || 'Hata';
        const message = response.message || 'Ürün kaydedilemedi';
        
        if (response.type === 'warning') {
          await swal.warning(title, message);
        } else {
          await swal.error(title, message);
        }
      }
    } catch (error) {
      await swal.error('Hata', 'Bir hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!productId) return;

    const result = await swal.deleteConfirm(
      'Ürünü Sil',
      'Bu ürünü silmek istediğinize emin misiniz? Bu işlem geri alınamaz.'
    );

    if (!result.isConfirmed) {
      return;
    }

    try {
      const response = await productApi.deleteProduct(productId);
      if (response.success) {
        const title = response.title || 'Ürün Silindi';
        const message = response.message || 'Ürün başarıyla silindi';
        
        if (response.type === 'success') {
          await swal.success(title, message);
        } else {
          await swal.success(title, message);
        }
        
        router.push('/products');
      } else {
        const title = response.title || 'Hata';
        const message = response.message || 'Ürün silinemedi';
        
        if (response.type === 'warning') {
          await swal.warning(title, message);
        } else {
          await swal.error(title, message);
        }
      }
    } catch (error) {
      await swal.error('Hata', 'Bir hata oluştu');
    }
  };

  const handleChange = (field: keyof ProductDTO, value: any) => {
    setProduct(prev => ({ ...prev, [field]: value }));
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
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <LoadingSpinner size="lg" />
          <div style={{ color: 'var(--text-muted)' }}>Yükleniyor...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/products')}
              className="p-2 rounded-md transition-colors"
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
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {productId ? 'Ürün Düzenle' : 'Yeni Ürün'}
              </h1>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {productId ? `ID: ${productId}` : 'Yeni ürün ekle'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {productId && (
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors"
                style={{
                  backgroundColor: 'transparent',
                  color: 'var(--danger)',
                  borderColor: 'var(--danger)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--danger-light)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <Trash2 className="w-4 h-4" />
                <span>Sil</span>
              </button>
            )}
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
              style={{
                backgroundColor: saving ? 'var(--surface-variant)' : 'var(--button-bg)',
                color: 'var(--button-text)',
                opacity: saving ? 0.7 : 1,
              }}
              onMouseEnter={(e) => {
                if (!saving) {
                  e.currentTarget.style.backgroundColor = 'var(--primary-hover)';
                }
              }}
              onMouseLeave={(e) => {
                if (!saving) {
                  e.currentTarget.style.backgroundColor = 'var(--button-bg)';
                }
              }}
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Kaydediliyor...' : 'Kaydet'}</span>
            </button>
          </div>
        </div>


        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div 
            className="rounded-lg border p-4 space-y-4"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
          >
            {/* Temel Bilgiler */}
            <div>
              <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                Temel Bilgiler
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Ürün Adı */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Ürün Adı *
                  </label>
                  <input
                    type="text"
                    value={product.ProductName || ''}
                    onChange={(e) => handleChange('ProductName', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
                    style={{
                      backgroundColor: 'var(--surface)',
                      color: 'var(--on-surface)',
                      borderColor: errors.ProductName ? 'var(--danger)' : 'var(--border-color)',
                      borderWidth: '1px',
                      borderStyle: 'solid',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = 'var(--primary)';
                      e.currentTarget.style.boxShadow = '0 0 0 3px var(--primary-light)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = errors.ProductName ? 'var(--danger)' : 'var(--border-color)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                  {errors.ProductName && (
                    <p className="mt-1 text-xs" style={{ color: 'var(--danger)' }}>{errors.ProductName}</p>
                  )}
                </div>

                {/* Kategori */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Kategori
                  </label>
                  <input
                    type="text"
                    value={product.ProductCategory || ''}
                    onChange={(e) => handleChange('ProductCategory', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Barkod */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Barkod
                  </label>
                  <input
                    type="text"
                    value={product.ProductBarcode || ''}
                    onChange={(e) => handleChange('ProductBarcode', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* SKU */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    SKU
                  </label>
                  <input
                    type="text"
                    value={product.SKU || ''}
                    onChange={(e) => handleChange('SKU', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

            {/* Fiyat ve Stok */}
            <div>
              <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                Fiyat ve Stok
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Satış Fiyatı */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Satış Fiyatı (₺)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={product.ProductPrice ?? ''}
                    onChange={(e) => handleChange('ProductPrice', e.target.value ? parseFloat(e.target.value) : undefined)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Maliyet */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Maliyet (₺)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={product.ProductCost ?? ''}
                    onChange={(e) => handleChange('ProductCost', e.target.value ? parseFloat(e.target.value) : undefined)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Stok */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Stok
                  </label>
                  <input
                    type="number"
                    value={product.ProductStock ?? ''}
                    onChange={(e) => handleChange('ProductStock', e.target.value ? parseInt(e.target.value) : undefined)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Minimum Stok */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Minimum Stok
                  </label>
                  <input
                    type="number"
                    value={product.ProductMinStock ?? ''}
                    onChange={(e) => handleChange('ProductMinStock', e.target.value ? parseInt(e.target.value) : undefined)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

            {/* Ek Bilgiler */}
            <div>
              <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                Ek Bilgiler
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Birim */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Birim
                  </label>
                  <select
                    value={product.ProductUnit || 'piece'}
                    onChange={(e) => handleChange('ProductUnit', e.target.value as 'piece' | 'kg' | 'liter' | 'meter')}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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
                    <option value="piece">Adet</option>
                    <option value="kg">Kilogram</option>
                    <option value="liter">Litre</option>
                    <option value="meter">Metre</option>
                  </select>
                </div>

                {/* Marka */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Marka
                  </label>
                  <input
                    type="text"
                    value={product.Brand || ''}
                    onChange={(e) => handleChange('Brand', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Tedarikçi */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Tedarikçi
                  </label>
                  <input
                    type="text"
                    value={product.Supplier || ''}
                    onChange={(e) => handleChange('Supplier', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Vergi Oranı */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Vergi Oranı (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={product.TaxRate ?? ''}
                    onChange={(e) => handleChange('TaxRate', e.target.value ? parseFloat(e.target.value) : undefined)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Ağırlık */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Ağırlık (kg)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={product.Weight ?? ''}
                    onChange={(e) => handleChange('Weight', e.target.value ? parseFloat(e.target.value) : undefined)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Boyutlar */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Boyutlar
                  </label>
                  <input
                    type="text"
                    placeholder="örn: 10x20x30"
                    value={product.Dimensions || ''}
                    onChange={(e) => handleChange('Dimensions', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Konum */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Konum
                  </label>
                  <input
                    type="text"
                    value={product.Location || ''}
                    onChange={(e) => handleChange('Location', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Son Kullanma Tarihi */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Son Kullanma Tarihi
                  </label>
                  <input
                    type="date"
                    value={product.ExpiryDate || ''}
                    onChange={(e) => handleChange('ExpiryDate', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

            {/* Açıklama ve Durum */}
            <div>
              <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                Açıklama ve Durum
              </h2>
              <div className="space-y-4">
                {/* Açıklama */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Açıklama
                  </label>
                  <textarea
                    value={product.ProductDescription || ''}
                    onChange={(e) => handleChange('ProductDescription', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all resize-none"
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

                {/* Etiketler */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Etiketler
                  </label>
                  <input
                    type="text"
                    placeholder="virgülle ayırın"
                    value={product.Tags || ''}
                    onChange={(e) => handleChange('Tags', e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg focus:outline-none transition-all"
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

                {/* Durum */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="status"
                    checked={product.Statu ?? true}
                    onChange={(e) => handleChange('Statu', e.target.checked)}
                    className="w-4 h-4 rounded"
                    style={{
                      accentColor: 'var(--primary)',
                    }}
                  />
                  <label htmlFor="status" className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Aktif
                  </label>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
}

