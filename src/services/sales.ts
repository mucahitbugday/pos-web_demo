import api from './api';
import { APIResponse } from '@/types/models';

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
    try {
      const response = await api.post<APIResponse<{ items: Sale[]; total: number }>>('/api/transaction/list', {
        page,
        limit,
      });
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: apiResponse.data.items || [],
        };
      }

      return {
        success: false,
        data: [],
        message: apiResponse.message || 'Satış listesi alınamadı',
      };
    } catch (error: any) {
      return {
        success: false,
        data: [],
        message: error.response?.data?.message || 'Satış listesi alınamadı',
      };
    }
  },

  // Belirli bir satışı getir
  async getSaleById(id: string): Promise<{ success: boolean; data?: Sale | null; message?: string }> {
    try {
      const response = await api.get<APIResponse<Sale>>(`/api/transaction/${id}`);
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: apiResponse.data,
        };
      }

      return {
        success: false,
        data: null,
        message: apiResponse.message || 'Satış bulunamadı',
      };
    } catch (error: any) {
      return {
        success: false,
        data: null,
        message: error.response?.data?.message || 'Satış bulunamadı',
      };
    }
  },

  // Satış özeti getir (Dashboard endpoint)
  async getSalesSummary(): Promise<{ success: boolean; data?: SalesSummary; message?: string }> {
    try {
      const response = await api.get<APIResponse<SalesSummary>>('/api/user/dashboard');
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: apiResponse.data,
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Satış özeti alınamadı',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Satış özeti alınamadı',
      };
    }
  },
};
