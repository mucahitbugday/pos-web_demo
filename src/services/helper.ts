import { apiRequest } from './auth';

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
    const response = await apiRequest<MenuItemResponse[]>('/api/helper/menuList', {
      method: 'GET',
    });

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
      };
    }

    return {
      success: false,
      message: response.message || 'Menü listesi alınamadı',
    };
  },
};

