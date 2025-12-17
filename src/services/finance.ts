import { apiRequest } from './auth';
import { FinanceTransactionDTO } from '@/types/models';
import { PaginationRequest, PaginationResponse } from './customer';

export const financeApi = {
  // Finans işlem listesi
  async getFinanceTransactionList(request: PaginationRequest): Promise<{ success: boolean; data?: PaginationResponse<FinanceTransactionDTO>; message?: string }> {
    const response = await apiRequest<{ items: FinanceTransactionDTO[]; total: number; page: number; limit: number; totalPages: number }>('/api/financeTransaction/list', {
      method: 'POST',
      body: JSON.stringify(request),
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: {
          items: response.data.items.map(item => new FinanceTransactionDTO(item)),
          total: response.data.total,
          page: response.data.page,
          limit: response.data.limit,
          totalPages: response.data.totalPages,
        },
      };
    }

    return {
      success: false,
      message: response.message || 'Finans işlem listesi alınamadı',
    };
  },

  // Finans işlem oluştur/güncelle
  async saveFinanceTransaction(transaction: Partial<FinanceTransactionDTO>): Promise<{ success: boolean; data?: FinanceTransactionDTO; message?: string }> {
    const response = await apiRequest<FinanceTransactionDTO>('/api/financeTransaction', {
      method: 'POST',
      body: JSON.stringify(transaction),
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: new FinanceTransactionDTO(response.data),
      };
    }

    return {
      success: false,
      message: response.message || 'Finans işlemi kaydedilemedi',
    };
  },

  // Finans işlem sil
  async deleteFinanceTransaction(id: number): Promise<{ success: boolean; message?: string }> {
    const response = await apiRequest(`/api/financeTransaction/${id}`, {
      method: 'DELETE',
    });

    return {
      success: response.success,
      message: response.message,
    };
  },
};

