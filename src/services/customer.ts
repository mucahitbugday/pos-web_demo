import { apiRequest } from './api';
import { CustomerDTO } from '@/types/models';

export interface PaginationRequest {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const customerApi = {
  // Müşteri listesi
  async getCustomerList(request: PaginationRequest): Promise<{ success: boolean; data?: PaginationResponse<CustomerDTO>; message?: string }> {
    const response = await apiRequest<{ items: CustomerDTO[]; total: number; page: number; limit: number; totalPages: number }>('/api/customer/list', {
      method: 'POST',
      data: request,
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: {
          items: response.data.items.map(item => new CustomerDTO(item)),
          total: response.data.total,
          page: response.data.page,
          limit: response.data.limit,
          totalPages: response.data.totalPages,
        },
      };
    }

    return {
      success: false,
      message: response.message || 'Müşteri listesi alınamadı',
    };
  },

  // Müşteri detayı
  async getCustomerDetail(id: number): Promise<{ success: boolean; data?: CustomerDTO; message?: string }> {
    const response = await apiRequest<CustomerDTO>(`/api/customer/${id}`, {
      method: 'GET',
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: new CustomerDTO(response.data),
      };
    }

    return {
      success: false,
      message: response.message || 'Müşteri bulunamadı',
    };
  },

  // Müşteri oluştur/güncelle
  async saveCustomer(customer: Partial<CustomerDTO>): Promise<{ success: boolean; data?: CustomerDTO; message?: string; title?: string; type?: string }> {
    const response = await apiRequest<CustomerDTO>('/api/customer', {
      method: 'POST',
      data: customer,
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: new CustomerDTO(response.data),
        message: response.message || undefined,
        title: response.title || undefined,
        type: response.type || undefined,
      };
    }

    return {
      success: false,
      message: response.message || 'Müşteri kaydedilemedi',
      title: response.title || undefined,
      type: response.type || undefined,
    };
  },

  // Müşteri sil
  async deleteCustomer(id: number): Promise<{ success: boolean; message?: string; title?: string; type?: string }> {
    const response = await apiRequest(`/api/customer/${id}`, {
      method: 'DELETE',
    });

    return {
      success: response.success,
      message: response.message || undefined,
      title: response.title || undefined,
      type: response.type || undefined,
    };
  },
};

