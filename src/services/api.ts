// Ortak API helper - Sadece axios kullanır
import api from './http';
import { APIResponse } from '@/types/models';

// API Response tipi
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string | null;
  title?: string | null;
  type?: 'success' | 'error' | 'warning' | 'info' | null;
}

/**
 * API çağrısı yapar - Sadece axios kullanır
 * API'den her zaman APIResponse modelinde data gelir
 * status: true ise başarılıdır, gerekirse data gelir
 * Mesajlar title ve message ile gelir, swal alert için type gönderilir
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    data?: any;
    headers?: Record<string, string>;
  } = {}
): Promise<ApiResponse<T>> {
  try {
    const config: any = {
      method: options.method || 'GET',
      url: endpoint,
    };

    if (options.data) {
      config.data = options.data;
    }

    if (options.headers) {
      config.headers = { ...config.headers, ...options.headers };
    }

    const response = await api.request<APIResponse>(config);
    const apiResponse = response.data;

    // APIResponse modeline göre parse et
    // status: true ise başarılı
    if (apiResponse.status) {
      return {
        success: true,
        data: apiResponse.data as T,
        message: apiResponse.message || null,
        title: apiResponse.title || null,
        type: apiResponse.type || null,
      };
    }

    // status: false ise hata
    return {
      success: false,
      data: undefined,
      message: apiResponse.message || 'Bir hata oluştu',
      title: apiResponse.title || null,
      type: apiResponse.type || null,
    };
  } catch (error: any) {
    console.error('API Error:', error);

    // Axios error response'dan APIResponse parse et
    const errorResponse = error.response?.data as APIResponse;
    
    if (errorResponse && typeof errorResponse === 'object') {
      return {
        success: false,
        data: undefined,
        message: errorResponse.message || error.message || 'Bağlantı hatası oluştu',
        title: errorResponse.title || null,
        type: errorResponse.type || null,
      };
    }

    // Network error veya parse edilemeyen hata
    return {
      success: false,
      data: undefined,
      message: error.message || 'Bağlantı hatası oluştu',
      title: null,
      type: null,
    };
  }
}
