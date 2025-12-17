// API servisleri için base types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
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
];

// API Servisleri
export const salesApi = {
  // Tüm satışları getir
  async getAllSales(): Promise<ApiResponse<Sale[]>> {
    // Simüle edilmiş API çağrısı
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      success: true,
      data: mockSales,
    };
  },

  // Belirli bir satışı getir
  async getSaleById(id: string): Promise<ApiResponse<Sale | null>> {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const sale = mockSales.find(s => s.id === id);
    
    return {
      success: true,
      data: sale || null,
      message: sale ? undefined : 'Satış bulunamadı',
    };
  },

  // Satış özeti getir
  async getSalesSummary(): Promise<ApiResponse<SalesSummary>> {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const totalRevenue = mockSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const totalOrders = mockSales.length;
    const averageOrderValue = totalRevenue / totalOrders;
    
    // Bugünkü satışlar (örnek)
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
        weeklyGrowth: 5.25, // Örnek değer
      },
    };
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

