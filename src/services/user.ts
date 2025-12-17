import api from './api';
import { APIResponse, UserDTO } from '@/types/models';

export const userApi = {
  // Kullanıcı bilgilerini getir (Dashboard endpoint'inden)
  async getUserInfo(): Promise<{ success: boolean; data?: UserDTO; message?: string }> {
    try {
      const response = await api.get<APIResponse<any>>('/api/user/dashboard');
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        // Dashboard response'undan user bilgilerini çıkar
        const userData = apiResponse.data.user || apiResponse.data;
        
        return {
          success: true,
          data: new UserDTO(userData),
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

  // Kullanıcı profilini güncelle
  async updateProfile(user: Partial<UserDTO>): Promise<{ success: boolean; data?: UserDTO; message?: string; title?: string; type?: string }> {
    try {
      const response = await api.post<APIResponse<UserDTO>>('/api/user/profile', user);
      const apiResponse = response.data;

      if (apiResponse.status) {
        return {
          success: true,
          data: apiResponse.data ? new UserDTO(apiResponse.data) : undefined,
          message: apiResponse.message || undefined,
          title: apiResponse.title || undefined,
          type: apiResponse.type || undefined,
        };
      }

      return {
        success: false,
        message: apiResponse.message || 'Profil güncellenemedi',
        title: apiResponse.title || undefined,
        type: apiResponse.type || undefined,
      };
    } catch (error: any) {
      const errorResponse = error.response?.data as APIResponse;
      return {
        success: false,
        message: errorResponse?.message || 'Profil güncellenemedi',
        title: errorResponse?.title || undefined,
        type: errorResponse?.type || undefined,
      };
    }
  },
};
