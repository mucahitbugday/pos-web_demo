'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import LoadingSpinner from '@/components/LoadingSpinner';
import Pagination from '@/components/Pagination';
import { productApi } from '@/services/product';
import { ProductDTO } from '@/types/models';
import { Search, Package, Eye, Filter, Download, Plus } from 'lucide-react';

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [stockFilter, setStockFilter] = useState<'all' | 'inStock' | 'lowStock' | 'outOfStock'>('all');
  const itemsPerPage = 10;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      console.log('📡 [PRODUCTS PAGE] API çağrısı başlatıldı', { currentPage, searchTerm, sortBy, sortOrder });
      const response = await productApi.getProductList({
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm || undefined,
        sortBy: sortBy || undefined,
        sortOrder: sortOrder,
      });

      if (response.success && response.data) {
        let filteredProducts = response.data.items;

        // Kategori filtresi
        if (categoryFilter) {
          filteredProducts = filteredProducts.filter(p => 
            p.ProductCategory?.toLowerCase().includes(categoryFilter.toLowerCase())
          );
        }

        // Stok filtresi
        if (stockFilter === 'inStock') {
          filteredProducts = filteredProducts.filter(p => 
            p.ProductStock !== null && p.ProductStock !== undefined && p.ProductStock > 0
          );
        } else if (stockFilter === 'lowStock') {
          filteredProducts = filteredProducts.filter(p => {
            const stock = p.ProductStock;
            const minStock = p.ProductMinStock;
            return stock !== null && 
                   stock !== undefined && 
                   minStock !== null && 
                   minStock !== undefined && 
                   stock <= minStock;
          });
        } else if (stockFilter === 'outOfStock') {
          filteredProducts = filteredProducts.filter(p => 
            p.ProductStock === null || p.ProductStock === undefined || p.ProductStock === 0
          );
        }

        setProducts(filteredProducts);
        setTotalPages(response.data.totalPages);
        setTotalItems(response.data.total);
      }
    } catch (error) {
      console.error('Ürünler yüklenirken hata oluştu:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, sortBy, sortOrder, categoryFilter, stockFilter, itemsPerPage]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Kategorileri çıkar
  const categories = useMemo(() => {
    const cats = new Set<string>();
    products.forEach(p => {
      if (p.ProductCategory) {
        cats.add(p.ProductCategory);
      }
    });
    return Array.from(cats).sort();
  }, [products]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const getStockStatus = (product: ProductDTO) => {
    if (product.ProductStock === null || product.ProductStock === undefined) {
      return { text: 'Bilinmiyor', color: 'var(--text-muted)' };
    }
    if (product.ProductStock === 0) {
      return { text: 'Stokta Yok', color: 'var(--danger)' };
    }
    if (product.ProductMinStock && product.ProductStock <= product.ProductMinStock) {
      return { text: 'Düşük Stok', color: 'var(--warning)' };
    }
    return { text: 'Stokta', color: 'var(--success)' };
  };

  const formatPrice = (price?: number) => {
    if (price === null || price === undefined) return '-';
    return `₺${price.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  if (loading && products.length === 0) {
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
        {/* Minimal Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Ürünler</h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {totalItems} kayıt
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => router.push('/products/new')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
              style={{
                backgroundColor: 'var(--button-bg)',
                color: 'var(--button-text)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--primary-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--button-bg)';
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Yeni Ürün</span>
            </button>
            <button 
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors"
              style={{
                backgroundColor: 'var(--button-secondary)',
                color: 'var(--button-secondary-text)',
                borderColor: 'var(--border-color)',
                borderWidth: '1px',
                borderStyle: 'solid',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--button-secondary)';
              }}
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dışa Aktar</span>
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search 
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" 
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              placeholder="Ürün adı, barkod veya SKU ile ara..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg focus:outline-none transition-all"
              style={{
                backgroundColor: 'var(--card-bg)',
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

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 text-sm rounded-lg focus:outline-none transition-all"
              style={{
                backgroundColor: 'var(--card-bg)',
                color: 'var(--on-surface)',
                borderColor: 'var(--border-color)',
                borderWidth: '1px',
                borderStyle: 'solid',
              }}
            >
              <option value="">Tüm Kategoriler</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            {/* Stock Filter */}
            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value as typeof stockFilter);
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 text-sm rounded-lg focus:outline-none transition-all"
              style={{
                backgroundColor: 'var(--card-bg)',
                color: 'var(--on-surface)',
                borderColor: 'var(--border-color)',
                borderWidth: '1px',
                borderStyle: 'solid',
              }}
            >
              <option value="all">Tüm Stok Durumları</option>
              <option value="inStock">Stokta</option>
              <option value="lowStock">Düşük Stok</option>
              <option value="outOfStock">Stokta Yok</option>
            </select>

            {/* Sort */}
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSortBy(field);
                setSortOrder(order as 'asc' | 'desc');
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 text-sm rounded-lg focus:outline-none transition-all"
              style={{
                backgroundColor: 'var(--card-bg)',
                color: 'var(--on-surface)',
                borderColor: 'var(--border-color)',
                borderWidth: '1px',
                borderStyle: 'solid',
              }}
            >
              <option value="-desc">Sıralama</option>
              <option value="ProductName-asc">İsme Göre (A-Z)</option>
              <option value="ProductName-desc">İsme Göre (Z-A)</option>
              <option value="ProductPrice-desc">Fiyata Göre (Yüksek)</option>
              <option value="ProductPrice-asc">Fiyata Göre (Düşük)</option>
              <option value="ProductStock-desc">Stoka Göre (Yüksek)</option>
              <option value="ProductStock-asc">Stoka Göre (Düşük)</option>
            </select>
          </div>
        </div>

        {/* Products List */}
        <div 
          className="rounded-lg border overflow-hidden"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          {products.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Package className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
              <p style={{ color: 'var(--text-muted)' }}>
                {searchTerm || categoryFilter || stockFilter !== 'all' 
                  ? 'Arama sonucu bulunamadı' 
                  : 'Henüz ürün kaydı yok'}
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
                {products.map((product) => {
                  const stockStatus = getStockStatus(product);
                  return (
                    <div
                      key={product.ProductID}
                      className="px-4 py-3 transition-colors cursor-pointer group"
                      style={{ backgroundColor: 'transparent' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--surface)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                      onClick={() => router.push(`/products/${product.ProductID}`)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          {/* Product Info */}
                          <div className="flex flex-col gap-1 flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                                {product.ProductName}
                              </span>
                              {product.ProductBarcode && (
                                <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
                                  backgroundColor: 'var(--surface-variant)',
                                  color: 'var(--text-muted)'
                                }}>
                                  {product.ProductBarcode}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                              {product.ProductCategory && (
                                <span>{product.ProductCategory}</span>
                              )}
                              {product.SKU && (
                                <span>SKU: {product.SKU}</span>
                              )}
                            </div>
                          </div>

                          {/* Price */}
                          <div className="text-right hidden md:block">
                            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                              {formatPrice(product.ProductPrice)}
                            </div>
                            {product.ProductCost && (
                              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                Maliyet: {formatPrice(product.ProductCost)}
                              </div>
                            )}
                          </div>

                          {/* Stock */}
                          <div className="text-right">
                            <div className="text-sm font-semibold" style={{ color: stockStatus.color }}>
                              {product.ProductStock !== null && product.ProductStock !== undefined 
                                ? product.ProductStock 
                                : '-'} {product.ProductUnit || 'adet'}
                            </div>
                            <div className="text-xs" style={{ color: stockStatus.color }}>
                              {stockStatus.text}
                            </div>
                          </div>

                          {/* Action */}
                          <div className="flex items-center">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                router.push(`/products/${product.ProductID}`);
                              }}
                              className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                              style={{ color: 'var(--text-secondary)' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                                e.currentTarget.style.color = 'var(--primary)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = 'var(--text-secondary)';
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={totalItems}
                />
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}

