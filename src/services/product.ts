import { apiRequest } from './api';
import { ProductDTO } from '@/types/models';
import { PaginationRequest, PaginationResponse } from './customer';

export const productApi = {
  // Ürün listesi
  async getProductList(request: PaginationRequest): Promise<{ success: boolean; data?: PaginationResponse<ProductDTO>; message?: string }> {
    const response = await apiRequest<{ items: ProductDTO[]; total: number; page: number; limit: number; totalPages: number }>('/api/product/list', {
      method: 'POST',
      data: request,
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: {
          items: response.data.items.map(item => new ProductDTO(item)),
          total: response.data.total,
          page: response.data.page,
          limit: response.data.limit,
          totalPages: response.data.totalPages,
        },
      };
    }

    return {
      success: false,
      message: response.message || 'Ürün listesi alınamadı',
    };
  },

  // Ürün detayı
  async getProductDetail(id: number): Promise<{ success: boolean; data?: ProductDTO; message?: string }> {
    const response = await apiRequest<ProductDTO>(`/api/product/${id}`, {
      method: 'GET',
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: new ProductDTO(response.data),
      };
    }

    return {
      success: false,
      message: response.message || 'Ürün bulunamadı',
    };
  },

  // Ürün oluştur/güncelle
  async saveProduct(product: Partial<ProductDTO>): Promise<{ success: boolean; data?: ProductDTO; message?: string; title?: string; type?: string }> {
    const response = await apiRequest<ProductDTO>('/api/product', {
      method: 'POST',
      data: product,
    });

    if (response.success) {
      return {
        success: true,
        data: response.data ? new ProductDTO(response.data) : undefined,
        message: response.message || undefined,
        title: response.title || undefined,
        type: response.type || undefined,
      };
    }

    return {
      success: false,
      message: response.message || 'Ürün kaydedilemedi',
      title: response.title || undefined,
      type: response.type || undefined,
    };
  },

  // Ürün sil
  async deleteProduct(id: number): Promise<{ success: boolean; message?: string; title?: string; type?: string }> {
    const response = await apiRequest(`/api/product/${id}`, {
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

