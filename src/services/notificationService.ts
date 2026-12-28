import { api } from '@/lib/apiClient';

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export const notificationService = {
  getNotifications: () => api.get<NotificationItem[]>('/api/v1/notifications'),
  markRead: (id: string) => api.post<void>(`/api/v1/notifications/${id}/read`, {}),
  markAllRead: () => api.post<void>('/api/v1/notifications/mark-all-read', {}),
};
