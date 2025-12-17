'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { salesApi, Sale } from '@/services/sales';
import { ArrowLeft, Printer, Download } from 'lucide-react';

export default function SaleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [sale, setSale] = useState<Sale | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSale = async () => {
      try {
        const response = await salesApi.getSaleById(params.id as string);
        if (response.success && response.data) {
          setSale(response.data);
        }
      } catch (error) {
        console.error('Satış detayı yüklenirken hata oluştu:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchSale();
    }
  }, [params.id]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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

  if (!sale) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-64">
          <p className="mb-4" style={{ color: 'var(--text-muted)' }}>Satış bulunamadı</p>
          <button
            onClick={() => router.push('/sales')}
            style={{ color: 'var(--primary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--primary-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--primary)';
            }}
          >
            Satışlar listesine dön
          </button>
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
              onClick={() => router.push('/sales')}
              className="p-2 rounded-lg transition-colors"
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
              <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Satış Detayı</h1>
              <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>Satış #{sale.id}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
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
              <Printer className="w-4 h-4" />
              <span>Yazdır</span>
            </button>
            <button 
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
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
              <Download className="w-4 h-4" />
              <span>İndir</span>
            </button>
          </div>
        </div>

        {/* Sale Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div 
            className="rounded-lg shadow-sm border p-6"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
          >
            <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Müşteri</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{sale.customerName}</p>
          </div>
          <div 
            className="rounded-lg shadow-sm border p-6"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
          >
            <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Tarih</p>
            <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{formatDate(sale.date)}</p>
          </div>
          <div 
            className="rounded-lg shadow-sm border p-6"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--card-border)',
            }}
          >
            <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Durum</p>
            <span 
              className="inline-block px-3 py-1 text-sm font-medium rounded-full"
              style={getStatusColor(sale.status)}
            >
              {getStatusText(sale.status)}
            </span>
          </div>
        </div>

        {/* Items Table */}
        <div 
          className="rounded-lg shadow-sm border overflow-hidden"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          <div className="p-6 border-b" style={{ borderColor: 'var(--border-color)' }}>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Satış Kalemleri</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-color)' }} className="border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    Ürün Adı
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    Miktar
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    Birim Fiyat
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    Toplam
                  </th>
                </tr>
              </thead>
              <tbody style={{ borderColor: 'var(--border-color)' }} className="divide-y">
                {sale.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      {item.productName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {item.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--text-secondary)' }}>
                      ₺{item.unitPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-right" style={{ color: 'var(--text-primary)' }}>
                      ₺{item.totalPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-6 border-t" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--surface)' }}>
            <div className="flex justify-between items-center">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>Ödeme Yöntemi:</span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{getPaymentMethodText(sale.paymentMethod)}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Toplam Tutar</p>
                <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  ₺{sale.totalAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

