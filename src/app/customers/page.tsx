'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import LoadingSpinner from '@/components/LoadingSpinner';
import Pagination from '@/components/Pagination';
import { customerApi } from '@/services/customer';
import { CustomerDTO } from '@/types/models';
import { Search, Users, Plus, Download, Trash2, Eye, Phone, Mail, MapPin } from 'lucide-react';
import swal from '@/utils/swal';

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<CustomerDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const itemsPerPage = 10;

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      console.log('📡 [CUSTOMERS PAGE] API çağrısı başlatıldı', { currentPage, searchTerm, sortBy, sortOrder });
      const response = await customerApi.getCustomerList({
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm || undefined,
        sortBy: sortBy || undefined,
        sortOrder: sortOrder,
      });

      if (response.success && response.data) {
        let filteredCustomers = response.data.items;

        // Tip filtresi
        if (typeFilter) {
          filteredCustomers = filteredCustomers.filter(c => 
            c.CustomerType?.toLowerCase().includes(typeFilter.toLowerCase())
          );
        }

        // Durum filtresi
        if (statusFilter === 'active') {
          filteredCustomers = filteredCustomers.filter(c => c.Statu === true);
        } else if (statusFilter === 'inactive') {
          filteredCustomers = filteredCustomers.filter(c => c.Statu === false);
        }

        setCustomers(filteredCustomers);
        setTotalPages(response.data.totalPages);
        setTotalItems(response.data.total);
      }
    } catch (error) {
      console.error('Müşteriler yüklenirken hata oluştu:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, sortBy, sortOrder, typeFilter, statusFilter, itemsPerPage]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Müşteri tiplerini çıkar
  const customerTypes = useMemo(() => {
    const types = new Set<string>();
    customers.forEach(c => {
      if (c.CustomerType) {
        types.add(c.CustomerType);
      }
    });
    return Array.from(types).sort();
  }, [customers]);

  const handleDelete = async (customerId: number, customerName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const result = await swal.deleteConfirm(
      'Müşteriyi Sil',
      `${customerName} adlı müşteriyi silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`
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
        'Başarılı',
        'Müşteri başarıyla silindi'
      );
      
      if (response.success) {
        fetchCustomers();
      }
    } catch (error) {
      await swal.error('Hata', 'Bir hata oluştu');
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('tr-TR');
    } catch {
      return '-';
    }
  };

  if (loading && customers.length === 0) {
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
            <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Müşteriler</h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {totalItems} kayıt
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => router.push('/customers/0')}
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
              <span className="hidden sm:inline">Yeni Müşteri</span>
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
              placeholder="Müşteri adı, telefon, e-posta ile ara..."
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
            {/* Type Filter */}
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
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
              <option value="">Tüm Tipler</option>
              {customerTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as typeof statusFilter);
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
              <option value="all">Tüm Durumlar</option>
              <option value="active">Aktif</option>
              <option value="inactive">Pasif</option>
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
              <option value="Name-asc">İsme Göre (A-Z)</option>
              <option value="Name-desc">İsme Göre (Z-A)</option>
              <option value="LastPurchaseDate-desc">Son Alış (Yeni)</option>
              <option value="LastPurchaseDate-asc">Son Alış (Eski)</option>
            </select>
          </div>
        </div>

        {/* Customers List */}
        <div 
          className="rounded-lg border overflow-hidden"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          {customers.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Users className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
              <p style={{ color: 'var(--text-muted)' }}>
                {searchTerm || typeFilter || statusFilter !== 'all' 
                  ? 'Arama sonucu bulunamadı' 
                  : 'Henüz müşteri kaydı yok'}
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
                {customers.map((customer) => {
                  const fullName = `${customer.Name || ''} ${customer.Surname || ''}`.trim();
                  return (
                    <div
                      key={customer.CustomerID}
                      className="px-4 py-3 transition-colors group"
                      style={{ backgroundColor: 'transparent' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--surface)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div 
                          className="flex items-center gap-4 flex-1 min-w-0 cursor-pointer"
                          onClick={() => router.push(`/customers/${customer.CustomerID}`)}
                        >
                          {/* Customer Info */}
                          <div className="flex flex-col gap-1 flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                                {fullName || 'İsimsiz Müşteri'}
                              </span>
                              {customer.CustomerType && (
                                <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
                                  backgroundColor: 'var(--surface-variant)',
                                  color: 'var(--text-muted)'
                                }}>
                                  {customer.CustomerType}
                                </span>
                              )}
                              {customer.Statu === false && (
                                <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
                                  backgroundColor: 'var(--danger)',
                                  color: '#ffffff'
                                }}>
                                  Pasif
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-xs flex-wrap" style={{ color: 'var(--text-muted)' }}>
                              {customer.Phone && (
                                <span className="flex items-center gap-1">
                                  <Phone className="w-3 h-3" />
                                  {customer.Phone}
                                </span>
                              )}
                              {customer.Email && (
                                <span className="flex items-center gap-1">
                                  <Mail className="w-3 h-3" />
                                  {customer.Email}
                                </span>
                              )}
                              {customer.City && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {customer.City}{customer.District ? `, ${customer.District}` : ''}
                                </span>
                              )}
                            </div>
                            {customer.LastPurchaseDate && (
                              <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                                Son Alış: {formatDate(customer.LastPurchaseDate)}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => router.push(`/customers/${customer.CustomerID}`)}
                            className="p-1.5 rounded-md transition-colors"
                            style={{ color: 'var(--text-muted)' }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                              e.currentTarget.style.color = 'var(--primary)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                              e.currentTarget.style.color = 'var(--text-muted)';
                            }}
                            title="Görüntüle"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleDelete(customer.CustomerID, fullName, e)}
                            className="p-1.5 rounded-md transition-colors"
                            style={{ color: 'var(--text-muted)' }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--surface-elevated)';
                              e.currentTarget.style.color = 'var(--danger)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                              e.currentTarget.style.color = 'var(--text-muted)';
                            }}
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-4 py-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    itemsPerPage={itemsPerPage}
                    totalItems={totalItems}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
