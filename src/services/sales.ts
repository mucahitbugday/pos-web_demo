import { apiRequest } from './api';

// Satış verileri için types
export interface Sale {
  id: string;
  date: string;
  customerName: string;
  totalAmount: number;
  items: SaleItem[];
  paymentMethod: 'cash' | 'card' | 'mixed';
  status: 'completed' | 'cancelled' | 'refunded';
}

export interface SaleItem {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface SalesSummary {
  totalSales: number;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  todaySales: number;
  todayRevenue: number;
  weeklyGrowth: number;
}

export const salesApi = {
  // Tüm satışları getir (Transaction list endpoint)
  async getAllSales(page: number = 1, limit: number = 100): Promise<{ success: boolean; data?: Sale[]; message?: string }> {
    const response = await apiRequest<{ items: Sale[]; total: number }>('/api/transaction/list', {
      method: 'POST',
      data: {
        page,
        limit,
      },
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data.items || [],
      };
    }

    return {
      success: false,
      data: [],
      message: response.message || 'Satış listesi alınamadı',
    };
  },

  // Belirli bir satışı getir
  async getSaleById(id: string): Promise<{ success: boolean; data?: Sale | null; message?: string }> {
    const response = await apiRequest<Sale>(`/api/transaction/${id}`, {
      method: 'GET',
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
      };
    }

    return {
      success: false,
      data: null,
      message: response.message || 'Satış bulunamadı',
    };
  },

  // Satış özeti getir (Dashboard endpoint)
  async getSalesSummary(): Promise<{ success: boolean; data?: SalesSummary; message?: string }> {
    const response = await apiRequest<SalesSummary>('/api/user/dashboard', {
      method: 'GET',
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
      };
    }

    return {
      success: false,
      message: response.message || 'Satış özeti alınamadı',
    };
  },
};

