import { api } from '@/lib/apiClient';
import type { UserProfile, LoginResponse } from '@/types';

export const authService = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/api/v1/account/login', { email, password }),

  signup: (data: { fullName: string; email: string; password: string; city?: string }) =>
    api.post<LoginResponse>('/api/v1/account/signup', data),

  getProfile: () => api.get<UserProfile>('/api/v1/account/profile'),

  updateProfile: (data: Partial<UserProfile>) =>
    api.put<UserProfile>('/api/v1/account/profile', data),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post<void>('/api/v1/account/change-password', { currentPassword, newPassword }),

  forgotPassword: (email: string) =>
    api.post<void>('/api/v1/account/forgot-password', { email }),

  resetPassword: (token: string, email: string, newPassword: string) =>
    api.post<void>('/api/v1/account/reset-password', { token, email, newPassword }),

  googleSignIn: (accessToken: string) =>
    api.post<LoginResponse>('/api/v1/account/google-signin', { accessToken }),
};
