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

// Mock data
const mockSales: Sale[] = [
  {
    id: '1',
    date: '2024-01-15T10:30:00',
    customerName: 'Ahmet Yılmaz',
    totalAmount: 1250.50,
    paymentMethod: 'card',
    status: 'completed',
    items: [
      { id: '1', productName: 'Ürün A', quantity: 2, unitPrice: 250, totalPrice: 500 },
      { id: '2', productName: 'Ürün B', quantity: 3, unitPrice: 250.17, totalPrice: 750.50 },
    ],
  },
  {
    id: '2',
    date: '2024-01-15T11:15:00',
    customerName: 'Mehmet Demir',
    totalAmount: 850.00,
    paymentMethod: 'cash',
    status: 'completed',
    items: [
      { id: '3', productName: 'Ürün C', quantity: 5, unitPrice: 170, totalPrice: 850 },
    ],
  },
  {
    id: '3',
    date: '2024-01-15T12:00:00',
    customerName: 'Ayşe Kaya',
    totalAmount: 2100.75,
    paymentMethod: 'mixed',
    status: 'completed',
    items: [
      { id: '4', productName: 'Ürün D', quantity: 1, unitPrice: 1200, totalPrice: 1200 },
      { id: '5', productName: 'Ürün E', quantity: 2, unitPrice: 450.375, totalPrice: 900.75 },
    ],
  },
  {
    id: '4',
    date: '2024-01-14T14:20:00',
    customerName: 'Fatma Şahin',
    totalAmount: 450.00,
    paymentMethod: 'card',
    status: 'completed',
    items: [
      { id: '6', productName: 'Ürün F', quantity: 3, unitPrice: 150, totalPrice: 450 },
    ],
  },
  {
    id: '5',
    date: '2024-01-14T16:45:00',
    customerName: 'Ali Çelik',
    totalAmount: 3200.00,
    paymentMethod: 'card',
    status: 'completed',
    items: [
      { id: '7', productName: 'Ürün G', quantity: 4, unitPrice: 800, totalPrice: 3200 },
    ],
  },
  {
    id: '6',
    date: '2024-01-14T10:20:00',
    customerName: 'Zeynep Arslan',
    totalAmount: 675.25,
    paymentMethod: 'cash',
    status: 'completed',
    items: [
      { id: '8', productName: 'Ürün H', quantity: 2, unitPrice: 337.625, totalPrice: 675.25 },
    ],
  },
  {
    id: '7',
    date: '2024-01-13T15:30:00',
    customerName: 'Can Özdemir',
    totalAmount: 1890.00,
    paymentMethod: 'card',
    status: 'completed',
    items: [
      { id: '9', productName: 'Ürün I', quantity: 3, unitPrice: 630, totalPrice: 1890 },
    ],
  },
  {
    id: '8',
    date: '2024-01-13T11:45:00',
    customerName: 'Selin Yıldız',
    totalAmount: 1450.75,
    paymentMethod: 'mixed',
    status: 'completed',
    items: [
      { id: '10', productName: 'Ürün J', quantity: 1, unitPrice: 1450.75, totalPrice: 1450.75 },
    ],
  },
  {
    id: '9',
    date: '2024-01-12T14:15:00',
    customerName: 'Burak Kaya',
    totalAmount: 980.50,
    paymentMethod: 'card',
    status: 'cancelled',
    items: [
      { id: '11', productName: 'Ürün K', quantity: 5, unitPrice: 196.10, totalPrice: 980.50 },
    ],
  },
  {
    id: '10',
    date: '2024-01-12T09:30:00',
    customerName: 'Elif Şen',
    totalAmount: 2250.00,
    paymentMethod: 'card',
    status: 'completed',
    items: [
      { id: '12', productName: 'Ürün L', quantity: 2, unitPrice: 1125, totalPrice: 2250 },
    ],
  },
  {
    id: '11',
    date: '2024-01-11T16:00:00',
    customerName: 'Murat Doğan',
    totalAmount: 550.00,
    paymentMethod: 'cash',
    status: 'completed',
    items: [
      { id: '13', productName: 'Ürün M', quantity: 4, unitPrice: 137.50, totalPrice: 550 },
    ],
  },
  {
    id: '12',
    date: '2024-01-11T13:20:00',
    customerName: 'Deniz Aydın',
    totalAmount: 3200.00,
    paymentMethod: 'card',
    status: 'refunded',
    items: [
      { id: '14', productName: 'Ürün N', quantity: 1, unitPrice: 3200, totalPrice: 3200 },
    ],
  },
  {
    id: '13',
    date: '2024-01-10T17:45:00',
    customerName: 'Emre Çetin',
    totalAmount: 1750.25,
    paymentMethod: 'card',
    status: 'completed',
    items: [
      { id: '15', productName: 'Ürün O', quantity: 3, unitPrice: 583.42, totalPrice: 1750.25 },
    ],
  },
  {
    id: '14',
    date: '2024-01-10T12:10:00',
    customerName: 'Gizem Özkan',
    totalAmount: 890.00,
    paymentMethod: 'cash',
    status: 'completed',
    items: [
      { id: '16', productName: 'Ürün P', quantity: 2, unitPrice: 445, totalPrice: 890 },
    ],
  },
  {
    id: '15',
    date: '2024-01-09T15:30:00',
    customerName: 'Onur Yılmaz',
    totalAmount: 2650.50,
    paymentMethod: 'card',
    status: 'completed',
    items: [
      { id: '17', productName: 'Ürün Q', quantity: 1, unitPrice: 2650.50, totalPrice: 2650.50 },
    ],
  },
];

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
    try {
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

      // Fallback: Mock data (development için)
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        success: true,
        data: mockSales,
      };
    } catch (error) {
      // Fallback: Mock data
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        success: true,
        data: mockSales,
      };
    }
  },

  // Belirli bir satışı getir
  async getSaleById(id: string): Promise<ApiResponse<Sale | null>> {
    try {
      const response = await apiCall<Sale>(`/api/transaction/${id}`, {
        method: 'GET',
      });

      if (response.success && response.data) {
        return response as ApiResponse<Sale | null>;
      }

      // Fallback: Mock data
      await new Promise(resolve => setTimeout(resolve, 300));
      const sale = mockSales.find(s => s.id === id);
      return {
        success: true,
        data: sale || null,
        message: sale ? undefined : 'Satış bulunamadı',
      };
    } catch (error) {
      // Fallback: Mock data
      await new Promise(resolve => setTimeout(resolve, 300));
      const sale = mockSales.find(s => s.id === id);
      return {
        success: true,
        data: sale || null,
        message: sale ? undefined : 'Satış bulunamadı',
      };
    }
  },

  // Satış özeti getir (Dashboard endpoint)
  async getSalesSummary(): Promise<ApiResponse<SalesSummary>> {
    try {
      const response = await apiCall<SalesSummary>('/api/user/dashboard', {
        method: 'GET',
      });

      if (response.success && response.data) {
        return response;
      }

      // Fallback: Mock data
      await new Promise(resolve => setTimeout(resolve, 400));
      const totalRevenue = mockSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
      const totalOrders = mockSales.length;
      const averageOrderValue = totalRevenue / totalOrders;
      
      const todaySales = mockSales.filter(sale => 
        new Date(sale.date).toDateString() === new Date().toDateString()
      ).length;
      const todayRevenue = mockSales
        .filter(sale => new Date(sale.date).toDateString() === new Date().toDateString())
        .reduce((sum, sale) => sum + sale.totalAmount, 0);
      
      return {
        success: true,
        data: {
          totalSales: totalOrders,
          totalRevenue,
          totalOrders,
          averageOrderValue,
          todaySales,
          todayRevenue,
          weeklyGrowth: 5.25,
        },
      };
    } catch (error) {
      // Fallback: Mock data
      await new Promise(resolve => setTimeout(resolve, 400));
      const totalRevenue = mockSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
      const totalOrders = mockSales.length;
      const averageOrderValue = totalRevenue / totalOrders;
      
      return {
        success: true,
        data: {
          totalSales: totalOrders,
          totalRevenue,
          totalOrders,
          averageOrderValue,
          todaySales: 0,
          todayRevenue: 0,
          weeklyGrowth: 5.25,
        },
      };
    }
  },

  // Tarih aralığına göre satışları getir
  async getSalesByDateRange(startDate: string, endDate: string): Promise<ApiResponse<Sale[]>> {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const filtered = mockSales.filter(sale => {
      const saleDate = new Date(sale.date);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return saleDate >= start && saleDate <= end;
    });
    
    return {
      success: true,
      data: filtered,
    };
  },

  // Haftalık istatistikler
  async getWeeklyStats(): Promise<ApiResponse<SalesStats[]>> {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Örnek haftalık veriler
    const weeklyData: SalesStats[] = [
      { sales: 45, revenue: 12500, orders: 45, growth: 2.5, label: 'Pazartesi' },
      { sales: 52, revenue: 14200, orders: 52, growth: 5.2, label: 'Salı' },
      { sales: 48, revenue: 13800, orders: 48, growth: -1.5, label: 'Çarşamba' },
      { sales: 61, revenue: 16800, orders: 61, growth: 8.3, label: 'Perşembe' },
      { sales: 55, revenue: 15200, orders: 55, growth: 3.1, label: 'Cuma' },
      { sales: 38, revenue: 11200, orders: 38, growth: -5.2, label: 'Cumartesi' },
      { sales: 42, revenue: 12800, orders: 42, growth: 1.8, label: 'Pazar' },
    ];
    
    return {
      success: true,
      data: weeklyData,
    };
  },
};

