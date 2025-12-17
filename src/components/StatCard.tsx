import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: LucideIcon;
  iconColor?: string;
}

export default function StatCard({ title, value, change, icon: Icon, iconColor = 'var(--primary)' }: StatCardProps) {
  const isPositive = change !== undefined && change >= 0;
  
  // Icon color'dan background color oluştur
  const getIconBgColor = (color: string) => {
    if (color === 'var(--success)' || color.includes('success')) return 'var(--success-light)';
    if (color === 'var(--primary)' || color.includes('primary')) return 'var(--primary-light)';
    if (color === 'var(--warning)' || color.includes('warning')) return 'var(--warning-light)';
    if (color === 'var(--danger)' || color.includes('danger')) return 'var(--danger-light)';
    if (color === 'var(--secondary)' || color.includes('secondary')) return 'rgba(139, 92, 246, 0.1)';
    return 'var(--primary-light)';
  };
  
  return (
    <div 
      className="rounded-lg shadow-sm border p-6"
      style={{
        backgroundColor: 'var(--card-bg)',
        borderColor: 'var(--card-border)',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>{title}</p>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{value}</p>
          {change !== undefined && (
            <p className="text-sm mt-2" style={{ color: isPositive ? 'var(--positive-change)' : 'var(--negative-change)' }}>
              {isPositive ? '+' : ''}{change.toFixed(2)}% 
              <span className="ml-1" style={{ color: 'var(--text-muted)' }}>Geçen haftaya göre</span>
            </p>
          )}
        </div>
        <div 
          className="p-3 rounded-lg"
          style={{ backgroundColor: getIconBgColor(iconColor) }}
        >
          <Icon className="w-6 h-6" style={{ color: iconColor }} />
        </div>
      </div>
    </div>
  );
}

