import api from './api';
import { APIResponse } from '@/types/models';

export interface MenuItemResponse {
  id: string;
  title: string;
  url: string | null;
  order: number;
  children: MenuItemResponse[];
}

export const helperApi = {
  // Menü listesi
  async getMenuList(): Promise<{ success: boolean; data?: MenuItemResponse[]; message?: string }> {
    try {
      const response = await api.get<APIResponse<MenuItemResponse[]>>('/api/helper/menuList');
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        return {
          success: true,
          data: apiResponse.data,
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Menü listesi alınamadı',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Menü listesi alınamadı',
      };
    }
  },
};
