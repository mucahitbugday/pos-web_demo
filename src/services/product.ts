import api from './api';
import { ProductDTO, APIResponse } from '@/types/models';
import { PaginationRequest, PaginationResponse } from './customer';

export const productApi = {
  // Ürün listesi
  async getProductList(request: PaginationRequest): Promise<{ success: boolean; data?: PaginationResponse<ProductDTO>; message?: string }> {
    try {
      const response = await api.post<APIResponse<{ items: ProductDTO[]; total: number; page: number; limit: number; totalPages: number }>>('/api/product/list', request);
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: {
            items: apiResponse.data.items.map(item => new ProductDTO(item)),
            total: apiResponse.data.total,
            page: apiResponse.data.page,
            limit: apiResponse.data.limit,
            totalPages: apiResponse.data.totalPages,
          },
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Ürün listesi alınamadı',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ürün listesi alınamadı',
      };
    }
  },

  // Ürün detayı
  async getProductDetail(id: number): Promise<{ success: boolean; data?: ProductDTO; message?: string }> {
    try {
      const response = await api.get<APIResponse<ProductDTO>>(`/api/product/${id}`);
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: new ProductDTO(apiResponse.data),
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Ürün bulunamadı',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ürün bulunamadı',
      };
    }
  },

  // Ürün oluştur/güncelle
  async saveProduct(product: Partial<ProductDTO>): Promise<{ success: boolean; data?: ProductDTO; message?: string; title?: string; type?: string }> {
    try {
      const response = await api.post<APIResponse<ProductDTO>>('/api/product', product);
      const apiResponse = response.data;

      if (apiResponse.status) {
        return {
          success: true,
          data: apiResponse.data ? new ProductDTO(apiResponse.data) : undefined,
          message: apiResponse.message || undefined,
          title: apiResponse.title || undefined,
          type: apiResponse.type || undefined,
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Ürün kaydedilemedi',
        title: apiResponse.title || undefined,
        type: apiResponse.type || undefined,
      };
    } catch (error: any) {
      const errorResponse = error.response?.data as APIResponse;
      return {
        success: false,
        message: errorResponse?.message || 'Ürün kaydedilemedi',
        title: errorResponse?.title || undefined,
        type: errorResponse?.type || undefined,
      };
    }
  },

  // Ürün sil
  async deleteProduct(id: number): Promise<{ success: boolean; message?: string; title?: string; type?: string }> {
    try {
      const response = await api.delete<APIResponse>(`/api/product/${id}`);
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
        message: errorResponse?.message || 'Ürün silinemedi',
        title: errorResponse?.title || undefined,
        type: errorResponse?.type || undefined,
      };
    }
  },
};
