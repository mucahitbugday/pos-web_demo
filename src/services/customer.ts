import api from './api';
import { CustomerDTO, APIResponse } from '@/types/models';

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
    try {
      const response = await api.post<APIResponse<{ items: CustomerDTO[]; total: number; page: number; limit: number; totalPages: number }>>('/api/customer/list', request);
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: {
            items: apiResponse.data.items.map(item => new CustomerDTO(item)),
            total: apiResponse.data.total,
            page: apiResponse.data.page,
            limit: apiResponse.data.limit,
            totalPages: apiResponse.data.totalPages,
          },
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Müşteri listesi alınamadı',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Müşteri listesi alınamadı',
      };
    }
  },

  // Müşteri detayı
  async getCustomerDetail(id: number): Promise<{ success: boolean; data?: CustomerDTO; message?: string }> {
    try {
      const response = await api.get<APIResponse<CustomerDTO>>(`/api/customer/${id}`);
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: new CustomerDTO(apiResponse.data),
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Müşteri bulunamadı',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Müşteri bulunamadı',
      };
    }
  },

  // Müşteri oluştur/güncelle
  async saveCustomer(customer: Partial<CustomerDTO>): Promise<{ success: boolean; data?: CustomerDTO; message?: string; title?: string; type?: string }> {
    try {
      const response = await api.post<APIResponse<CustomerDTO>>('/api/customer', customer);
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: new CustomerDTO(apiResponse.data),
          message: apiResponse.message || undefined,
          title: apiResponse.title || undefined,
          type: apiResponse.type || undefined,
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Müşteri kaydedilemedi',
        title: apiResponse.title || undefined,
        type: apiResponse.type || undefined,
      };
    } catch (error: any) {
      const errorResponse = error.response?.data as APIResponse;
      return {
        success: false,
        message: errorResponse?.message || 'Müşteri kaydedilemedi',
        title: errorResponse?.title || undefined,
        type: errorResponse?.type || undefined,
      };
    }
  },

  // Müşteri sil
  async deleteCustomer(id: number): Promise<{ success: boolean; message?: string; title?: string; type?: string }> {
    try {
      const response = await api.delete<APIResponse>(`/api/customer/${id}`);
      const apiResponse = response.data;

      return {
        success: apiResponse.status,
        message: apiResponse.message || undefined,
        title: apiResponse.title || undefined,
        type: apiResponse.type || undefined,
      };
    } catch (error: any) {
      const errorResponse = error.response?.data as APIResponse;
      return {
        success: false,
        message: errorResponse?.message || 'Müşteri silinemedi',
        title: errorResponse?.title || undefined,
        type: errorResponse?.type || undefined,
      };
    }
  },
};
