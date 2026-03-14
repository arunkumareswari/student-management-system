import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LoginRequest, AdminInfo, AuthState } from '@/types/auth.types';
import { authService } from '@/services/authService';
import toast from 'react-hot-toast';

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            isAuthenticated: false,
            admin: null,
            token: null,

            login: async (credentials: LoginRequest) => {
                try {
                    const response = await authService.login(credentials);

                    // Save token to localStorage
                    localStorage.setItem('access_token', response.access_token);

                    // Update state
                    set({
                        isAuthenticated: true,
                        admin: response.admin,
                        token: response.access_token,
                    });

                    toast.success(`Welcome back, ${response.admin.full_name}!`);
                } catch (error: any) {
                    const message = error.response?.data?.detail || 'Login failed';
                    toast.error(message);
                    throw error;
                }
            },

            logout: () => {
                localStorage.removeItem('access_token');
                set({
                    isAuthenticated: false,
                    admin: null,
                    token: null,
                });
                toast.success('Logged out successfully');
            },

            setAuth: (token: string, admin: AdminInfo) => {
                set({
                    isAuthenticated: true,
                    admin,
                    token,
                });
            },
        }),
        {
            name: 'auth-storage',
        }
    )
);
