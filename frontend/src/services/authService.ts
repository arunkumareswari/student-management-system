import api from './api';
import { LoginRequest, LoginResponse, AdminInfo } from '@/types/auth.types';

export const authService = {
    // Login
    login: async (credentials: LoginRequest): Promise<LoginResponse> => {
        const response = await api.post<LoginResponse>('/auth/login', credentials);
        return response.data;
    },

    // Logout
    logout: async (): Promise<void> => {
        await api.post('/auth/logout');
    },

    // Get current admin
    getCurrentAdmin: async (): Promise<AdminInfo> => {
        const response = await api.get<AdminInfo>('/auth/me');
        return response.data;
    },

    // Refresh token
    refreshToken: async (): Promise<{ access_token: string; token_type: string }> => {
        const response = await api.post('/auth/refresh');
        return response.data;
    },
};
