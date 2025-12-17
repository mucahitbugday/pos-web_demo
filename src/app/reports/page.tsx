'use client';

import Layout from '@/components/Layout';
import { BarChart3 } from 'lucide-react';

export default function ReportsPage() {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Raporlar</h1>
          <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>Detaylı satış raporları ve analizler</p>
        </div>
        
        <div 
          className="rounded-lg shadow-sm border p-12 text-center"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          <BarChart3 className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <h3 className="text-lg font-medium mb-2" style={{ color: 'var(--text-primary)' }}>Raporlar Yakında</h3>
          <p style={{ color: 'var(--text-muted)' }}>Bu bölüm yakında eklenecektir.</p>
        </div>
      </div>
    </Layout>
  );
}

