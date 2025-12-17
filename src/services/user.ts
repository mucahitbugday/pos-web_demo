import api from './api';
import { APIResponse } from '@/types/models';

export interface UserInfo {
  id: string | number;
  email: string;
  name?: string;
  surname?: string;
  phone?: string;
  storeName?: string;
  avatar?: string;
  role?: string;
  [key: string]: any;
}

export const userApi = {
  // Kullanıcı bilgilerini getir (Dashboard endpoint'inden)
  async getUserInfo(): Promise<{ success: boolean; data?: UserInfo; message?: string }> {
    try {
      const response = await api.get<APIResponse<any>>('/api/user/dashboard');
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        // Dashboard response'undan user bilgilerini çıkar
        const userData = apiResponse.data.user || apiResponse.data;
        
        return {
          success: true,
          data: {
            id: userData.id || userData.userId || userData.SessionUserID || '',
            email: userData.email || '',
            name: userData.name || userData.Name || '',
            surname: userData.surname || userData.Surname || '',
            phone: userData.phone || userData.Phone || '',
            storeName: userData.storeName || userData.StoreName || '',
            avatar: userData.avatar || userData.Avatar || '',
            role: userData.role || userData.Role || '',
            ...userData,
          },
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Kullanıcı bilgileri alınamadı',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Kullanıcı bilgileri alınamadı',
      };
    }
  },
};
