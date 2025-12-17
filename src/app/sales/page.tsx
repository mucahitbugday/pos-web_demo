'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { salesApi, Sale } from '@/services/sales';
import { Search, Download, Eye, Calendar, User, CreditCard } from 'lucide-react';

export default function SalesPage() {
  const router = useRouter();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let isMounted = true;
    const fetchSales = async () => {
      try {
        console.log('📡 [SALES PAGE] API çağrısı başlatıldı');
        const response = await salesApi.getAllSales();
        if (isMounted) {
          if (response.success && response.data) {
            setSales(response.data);
          } else {
            setSales([]);
          }
        }
      } catch (error) {
        console.error('Satışlar yüklenirken hata oluştu:', error);
        if (isMounted) {
          setSales([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSales();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredSales = useMemo(() => {
    return sales.filter(sale =>
      sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.id.includes(searchTerm) ||
      sale.totalAmount.toString().includes(searchTerm)
    );
  }, [sales, searchTerm]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Dün ' + date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays < 7) {
      return date.toLocaleDateString('tr-TR', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return { backgroundColor: 'var(--success-light)', color: 'var(--success)' };
      case 'cancelled':
        return { backgroundColor: 'var(--danger-light)', color: 'var(--danger)' };
      case 'refunded':
        return { backgroundColor: 'var(--warning-light)', color: 'var(--warning)' };
      default:
        return { backgroundColor: 'var(--surface-variant)', color: 'var(--text-secondary)' };
    }
  };

  const getPaymentMethodText = (method: string) => {
    switch (method) {
      case 'cash':
        return 'Nakit';
      case 'card':
        return 'Kart';
      case 'mixed':
        return 'Karışık';
      default:
        return method;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Tamamlandı';
      case 'cancelled':
        return 'İptal Edildi';
      case 'refunded':
        return 'İade Edildi';
      default:
        return status;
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
        {/* Minimal Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Satışlar</h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {filteredSales.length} kayıt
            </p>
          </div>
          <div className="flex items-center gap-2">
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

        {/* Minimal Search */}
        <div className="relative">
          <Search 
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" 
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            placeholder="Müşteri, ID veya tutar ile ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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

        {/* Scrollable Sales List */}
        <div 
          className="rounded-lg border overflow-hidden flex flex-col"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)',
            maxHeight: 'calc(100vh - 280px)',
          }}
        >
          {filteredSales.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p style={{ color: 'var(--text-muted)' }}>
                {searchTerm ? 'Arama sonucu bulunamadı' : 'Henüz satış kaydı yok'}
              </p>
            </div>
          ) : (
            <div className="overflow-y-auto divide-y" style={{ borderColor: 'var(--border-color)' }}>
              {filteredSales.map((sale) => (
                  <div
                    key={sale.id}
                    className="px-4 py-3 transition-colors cursor-pointer group"
                    style={{ backgroundColor: 'transparent' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--surface)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                    onClick={() => router.push(`/sales/${sale.id}`)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        {/* ID & Status */}
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                              #{sale.id}
                            </span>
                            <span 
                              className="px-1.5 py-0.5 text-xs font-medium rounded"
                              style={getStatusColor(sale.status)}
                            >
                              {getStatusText(sale.status)}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              <span>{formatDate(sale.date)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Customer */}
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <User className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                          <span className="text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                            {sale.customerName}
                          </span>
                        </div>

                        {/* Payment Method */}
                        <div className="hidden md:flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                            {getPaymentMethodText(sale.paymentMethod)}
                          </span>
                        </div>

                        {/* Amount */}
                        <div className="text-right">
                          <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            ₺{sale.totalAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                          </div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {sale.items.length} ürün
                          </div>
                        </div>

                        {/* Action */}
                        <div className="flex items-center">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/sales/${sale.id}`);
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
                ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

