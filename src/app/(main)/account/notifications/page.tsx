'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { notificationService } from '@/services/notificationService';

export default function NotificationsPage() {
  const qc = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationService.getNotifications,
  });

  const markAllMutation = useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  if (isLoading) return <div className="max-w-2xl mx-auto px-4 py-10 animate-pulse">Loading…</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Bell size={24} className="text-charcoal/50" />
          <h1 className="font-display text-3xl font-semibold text-charcoal">Notifications</h1>
          {unreadCount > 0 && (
            <span className="bg-forest text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => markAllMutation.mutate()}
            disabled={markAllMutation.isPending}
            className="flex items-center gap-1.5 text-sm text-forest font-medium hover:underline disabled:opacity-40"
          >
            <CheckCheck size={15} /> Mark all read
          </button>
        )}
      </div>

      {!notifications || notifications.length === 0 ? (
        <div className="text-center py-16 text-charcoal/50">
          <Bell size={40} className="mx-auto mb-3 text-charcoal/15" />
          <p>No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => { if (!n.isRead) markReadMutation.mutate(n.id); }}
              className={`rounded-xl p-4 border transition-all cursor-pointer group ${
                n.isRead
                  ? 'bg-white border-charcoal/8 hover:border-charcoal/15'
                  : 'bg-forest/5 border-forest/20 hover:bg-forest/8'
              }`}
            >
              <div className="flex items-start gap-3">
                {!n.isRead && (
                  <span className="mt-1.5 w-2 h-2 rounded-full bg-forest shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  {n.link ? (
                    <Link
                      href={n.link}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1 hover:text-forest transition-colors"
                    >
                      <p className="text-sm font-medium text-charcoal line-clamp-1">{n.title}</p>
                      <ExternalLink size={12} className="text-charcoal/30 group-hover:text-forest shrink-0" />
                    </Link>
                  ) : (
                    <p className="text-sm font-medium text-charcoal">{n.title}</p>
                  )}
                  <p className="text-sm text-charcoal/60 mt-0.5">{n.body}</p>
                  <p className="text-xs text-charcoal/40 mt-1.5">
                    {new Date(n.createdAt).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
