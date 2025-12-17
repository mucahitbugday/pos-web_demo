import { apiRequest } from './api';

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
    const response = await apiRequest<any>('/api/user/dashboard', {
      method: 'GET',
    });

    if (response.success && response.data) {
      // Dashboard response'undan user bilgilerini çıkar
      // API response yapısına göre ayarlanabilir
      const userData = response.data.user || response.data;
      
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
      message: response.message || 'Kullanıcı bilgileri alınamadı',
    };
  },
};

