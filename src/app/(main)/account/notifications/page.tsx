'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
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

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  if (isLoading) return <div className="max-w-2xl mx-auto px-4 py-10 animate-pulse">Loading…</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl font-semibold text-charcoal">Notifications</h1>
        {unreadCount > 0 && (
          <button
            onClick={() => markAllMutation.mutate()}
            className="text-sm text-forest font-medium hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>

      {!notifications || notifications.length === 0 ? (
        <div className="text-center py-16 text-charcoal/50">No notifications yet.</div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl p-4 border transition-colors ${
                n.isRead ? 'bg-white border-charcoal/8' : 'bg-forest/5 border-forest/20'
              }`}
            >
              {n.link ? (
                <Link href={n.link} className="block">
                  <p className="text-sm font-medium text-charcoal">{n.title}</p>
                  <p className="text-sm text-charcoal/60 mt-0.5">{n.body}</p>
                </Link>
              ) : (
                <>
                  <p className="text-sm font-medium text-charcoal">{n.title}</p>
                  <p className="text-sm text-charcoal/60 mt-0.5">{n.body}</p>
                </>
              )}
              <p className="text-xs text-charcoal/40 mt-2">
                {new Date(n.createdAt).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
