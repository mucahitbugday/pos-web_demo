'use client';

import Layout from '@/components/Layout';
import { Users } from 'lucide-react';

export default function CustomersReportsPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Müşteri Raporları</h1>
          <p style={{ color: 'var(--text-secondary)' }} className="mt-1">Müşteri analiz raporları</p>
        </div>
        
        <div 
          className="rounded-lg shadow-sm border p-12 text-center"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          <Users className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <h3 className="text-lg font-medium mb-2" style={{ color: 'var(--text-primary)' }}>Müşteri Raporları Yakında</h3>
          <p style={{ color: 'var(--text-muted)' }}>Bu bölüm yakında eklenecektir.</p>
        </div>
      </div>
    </Layout>
  );
}

