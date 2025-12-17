'use client';

import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import StatCard from '@/components/StatCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { salesApi, SalesSummary } from '@/services/sales';
import { DollarSign, ShoppingCart, TrendingUp, Package } from 'lucide-react';

export default function Dashboard() {
  const [summary, setSummary] = useState<SalesSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchSummary = async () => {
      try {
        console.log('📡 [DASHBOARD] API çağrısı başlatıldı - getSalesSummary');
        const response = await salesApi.getSalesSummary();
        if (isMounted) {
          if (response.success && response.data) {
            setSummary(response.data);
          } else {
            // Fallback: Default değerler
            setSummary({
              totalSales: 0,
              totalRevenue: 0,
              totalOrders: 0,
              averageOrderValue: 0,
              todaySales: 0,
              todayRevenue: 0,
              weeklyGrowth: 0,
            });
          }
        }
      } catch (error) {
        console.error('Veri yüklenirken hata oluştu:', error);
        // Hata durumunda default değerler
        if (isMounted) {
          setSummary({
            totalSales: 0,
            totalRevenue: 0,
            totalOrders: 0,
            averageOrderValue: 0,
            todaySales: 0,
            todayRevenue: 0,
            weeklyGrowth: 0,
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSummary();

    return () => {
      isMounted = false;
    };
  }, []);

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
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Dashboard</h1>
          <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>Satış istatistikleri ve özet bilgiler</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Toplam Gelir"
            value={`₺${(summary?.totalRevenue ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`}
            change={summary?.weeklyGrowth}
            icon={DollarSign}
            iconColor="var(--success)"
          />
          <StatCard
            title="Toplam Satış"
            value={summary?.totalSales ?? 0}
            change={5.25}
            icon={ShoppingCart}
            iconColor="var(--primary)"
          />
          <StatCard
            title="Sipariş Sayısı"
            value={summary?.totalOrders ?? 0}
            change={-2.25}
            icon={Package}
            iconColor="var(--secondary)"
          />
          <StatCard
            title="Ortalama Sipariş"
            value={`₺${(summary?.averageOrderValue ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`}
            change={6.65}
            icon={TrendingUp}
            iconColor="var(--warning)"
          />
        </div>

        {/* Recent Activity */}
        <div 
          className="rounded-lg shadow-sm border p-6"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Son Aktiviteler</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'var(--border-color)' }}>
              <div>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Yeni satış tamamlandı</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Ahmet Yılmaz - ₺1,250.50</p>
              </div>
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>2 dakika önce</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'var(--border-color)' }}>
              <div>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Yeni satış tamamlandı</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Mehmet Demir - ₺850.00</p>
              </div>
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>15 dakika önce</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Yeni satış tamamlandı</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Ayşe Kaya - ₺2,100.75</p>
              </div>
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>1 saat önce</span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
