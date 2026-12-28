'use client';

import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { notificationService } from '@/services/notificationService';
import { getChatConnection, startChatConnection } from '@/lib/signalr';

export function useNotificationBell() {
  const { isAuthenticated } = useAuth();
  const qc = useQueryClient();

  const { data: notifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationService.getNotifications,
    enabled: isAuthenticated,
    refetchInterval: 60_000, // poll every minute as fallback
  });

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  // Subscribe to real-time push
  useEffect(() => {
    if (!isAuthenticated) return;

    let mounted = true;

    startChatConnection()
      .then(() => {
        if (!mounted) return;
        const conn = getChatConnection();
        conn.on('NewNotification', () => {
          qc.invalidateQueries({ queryKey: ['notifications'] });
        });
      })
      .catch(() => {/* silent — SignalR is optional */});

    return () => {
      mounted = false;
      try {
        getChatConnection().off('NewNotification');
      } catch {/* ignore */}
    };
  }, [isAuthenticated, qc]);

  return { unreadCount };
}
