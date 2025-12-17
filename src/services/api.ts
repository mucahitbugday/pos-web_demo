// API servisleri için base types
import { APIResponse as BackendAPIResponse } from '@/types/models';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  title?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
}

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

export interface SalesStats {
  sales: number;
  revenue: number;
  orders: number;
  growth: number;
  label: string;
}

// API çağrısı helper - Axios kullanıyor (interceptor'lar otomatik token ekler)
import api from './http';
import { APIResponse as BackendAPIResponseType } from '@/types/models';

async function apiCall<T>(
  endpoint: string,
  options: { method?: string; body?: any; headers?: Record<string, string> } = {}
): Promise<ApiResponse<T>> {
  try {
    const config: any = {
      method: options.method || 'GET',
      url: endpoint,
    };

    if (options.body) {
      config.data = options.body;
    }

    if (options.headers) {
      config.headers = { ...config.headers, ...options.headers };
    }

    const response = await api.request<BackendAPIResponseType>(config);
    const apiResponse = response.data;

    // Mesaj kontrolü: önce data içinde, sonra direkt message
    const message = apiResponse.data?.message || apiResponse.message;
    const title = apiResponse.data?.title || apiResponse.title;
    const type = apiResponse.data?.type || apiResponse.type;

    return {
      success: apiResponse.status,
      data: apiResponse.data as T,
      message: message || undefined,
      title: title || undefined,
      type: type || undefined,
    };
  } catch (error: any) {
    console.error('API Error:', error);
    
    // Axios error response'dan mesaj al (data içinde veya direkt)
    const errorData = error.response?.data as BackendAPIResponseType;
    const errorMessage = errorData?.data?.message || errorData?.message || error.message || 'Bağlantı hatası oluştu';
    const errorTitle = errorData?.data?.title || errorData?.title;
    const errorType = errorData?.data?.type || errorData?.type;
    
    return {
      success: false,
      message: errorMessage,
      title: errorTitle || undefined,
      type: errorType || undefined,
    };
  }
}

// API Servisleri
export const salesApi = {
  // Tüm satışları getir (Transaction list endpoint)
  async getAllSales(page: number = 1, limit: number = 100): Promise<ApiResponse<Sale[]>> {
    const response = await apiCall<{ items: Sale[]; total: number }>('/api/transaction/list', {
      method: 'POST',
      body: JSON.stringify({
        page,
        limit,
      }),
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
  async getSaleById(id: string): Promise<ApiResponse<Sale | null>> {
    const response = await apiCall<Sale>(`/api/transaction/${id}`, {
      method: 'GET',
    });

    if (response.success && response.data) {
      return response as ApiResponse<Sale | null>;
    }

    return {
      success: false,
      data: null,
      message: response.message || 'Satış bulunamadı',
    };
  },

  // Satış özeti getir (Dashboard endpoint)
  async getSalesSummary(): Promise<ApiResponse<SalesSummary>> {
    const response = await apiCall<SalesSummary>('/api/user/dashboard', {
      method: 'GET',
    });

    if (response.success && response.data) {
      return response;
    }

    return {
      success: false,
      message: response.message || 'Satış özeti alınamadı',
    };
  },

  // Tarih aralığına göre satışları getir
  async getSalesByDateRange(startDate: string, endDate: string): Promise<ApiResponse<Sale[]>> {
    const response = await apiCall<{ items: Sale[]; total: number }>('/api/transaction/list', {
      method: 'POST',
      body: JSON.stringify({
        page: 1,
        limit: 1000,
        startDate,
        endDate,
      }),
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

  // Haftalık istatistikler
  async getWeeklyStats(): Promise<ApiResponse<SalesStats[]>> {
    return {
      success: false,
      data: [],
      message: 'Haftalık istatistikler henüz implement edilmedi',
    };
  },
};

