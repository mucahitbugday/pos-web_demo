import api from './api';
import { FinanceTransactionDTO, APIResponse } from '@/types/models';
import { PaginationRequest, PaginationResponse } from './customer';

export const financeApi = {
  // Finans işlem listesi
  async getFinanceTransactionList(request: PaginationRequest): Promise<{ success: boolean; data?: PaginationResponse<FinanceTransactionDTO>; message?: string }> {
    try {
      const response = await api.post<APIResponse<{ items: FinanceTransactionDTO[]; total: number; page: number; limit: number; totalPages: number }>>('/api/financeTransaction/list', request);
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: {
            items: apiResponse.data.items.map((item: any) => new FinanceTransactionDTO(item)),
            total: apiResponse.data.total,
            page: apiResponse.data.page,
            limit: apiResponse.data.limit,
            totalPages: apiResponse.data.totalPages,
          },
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Finans işlem listesi alınamadı',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Finans işlem listesi alınamadı',
      };
    }
  },

  // Finans işlem oluştur/güncelle
  async saveFinanceTransaction(transaction: Partial<FinanceTransactionDTO>): Promise<{ success: boolean; data?: FinanceTransactionDTO; message?: string }> {
    try {
      const response = await api.post<APIResponse<FinanceTransactionDTO>>('/api/financeTransaction', transaction);
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: new FinanceTransactionDTO(apiResponse.data),
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Finans işlemi kaydedilemedi',
      };
    } catch (error: any) {
      const errorResponse = error.response?.data as APIResponse;
      return {
        success: false,
        message: errorResponse?.message || 'Finans işlemi kaydedilemedi',
      };
    }
  },

  // Finans işlem sil
  async deleteFinanceTransaction(id: number): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await api.delete<APIResponse>(`/api/financeTransaction/${id}`);
      const apiResponse = response.data;

      return {
        success: apiResponse.status,
        message: apiResponse.message || undefined,
      };
    } catch (error: any) {
      const errorResponse = error.response?.data as APIResponse;
      return {
        success: false,
        message: errorResponse?.message || 'Finans işlemi silinemedi',
      };
    }
  },
};
