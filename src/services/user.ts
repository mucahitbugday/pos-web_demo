import api from './api';
import { APIResponse, UserDTO } from '@/types/models';

export const userApi = {
  // Kullanıcı bilgilerini getir (Dashboard endpoint'inden)
  async getUserInfo(): Promise<APIResponse<UserDTO>> {
    try {
      const response = await api.get<APIResponse<any>>('/api/user/dashboard');
      const apiResponse = response.data;

      if (apiResponse.status && apiResponse.data) {
        // Dashboard response'undan user bilgilerini çıkar
        const userData = apiResponse.data.user || apiResponse.data;
        
        return {
          status: true,
          data: new UserDTO(userData),
          message: apiResponse.message || null,
          title: apiResponse.title || null,
          type: apiResponse.type || null,
        };
      }

      return {
        status: false,
        data: null,
        message: apiResponse.message || 'Kullanıcı bilgileri alınamadı',
        title: apiResponse.title || null,
        type: apiResponse.type || null,
      };
    } catch (error: any) {
      const errorResponse = error.response?.data as APIResponse;
      return {
        status: false,
        data: null,
        message: errorResponse?.message || error.message || 'Kullanıcı bilgileri alınamadı',
        title: errorResponse?.title || null,
        type: errorResponse?.type || null,
      };
    }
  },

  // Kullanıcı profilini güncelle
  async updateProfile(user: Partial<UserDTO>): Promise<APIResponse<UserDTO>> {
    try {
      const response = await api.post<APIResponse<UserDTO>>('/api/user/profile', user);
      const apiResponse = response.data;

      if (apiResponse.status) {
        return {
          status: true,
          data: apiResponse.data ? new UserDTO(apiResponse.data) : null,
          message: apiResponse.message || null,
          title: apiResponse.title || null,
          type: apiResponse.type || null,
        };
      }

      return {
        status: false,
        data: null,
        message: apiResponse.message || 'Profil güncellenemedi',
        title: apiResponse.title || null,
        type: apiResponse.type || null,
      };
    } catch (error: any) {
      const errorResponse = error.response?.data as APIResponse;
      return {
        status: false,
        data: null,
        message: errorResponse?.message || 'Profil güncellenemedi',
        title: errorResponse?.title || null,
        type: errorResponse?.type || null,
      };
    }
  },
};
