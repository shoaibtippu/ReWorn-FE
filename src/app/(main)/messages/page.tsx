'use client';

import { Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/apiClient';
import { startChatConnection, getChatConnection } from '@/lib/signalr';
import { useAuth } from '@/hooks/useAuth';
import type { ConversationResponse, MessageResponse } from '@/types/conversations';

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-4 py-10 animate-pulse">Loading…</div>}>
      <MessagesContent />
    </Suspense>
  );
}

function MessagesContent() {
  const searchParams = useSearchParams();
  const activeConvId = searchParams.get('conversation');
  const { user } = useAuth();
  const currentUserId = user?.userId ?? '';

  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: conversations } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => api.get<ConversationResponse[]>('/api/v1/conversations'),
  });

  const { data: loadedMessages } = useQuery({
    queryKey: ['messages', activeConvId],
    queryFn: () => api.get<MessageResponse[]>(`/api/v1/conversations/${activeConvId}/messages`),
    enabled: !!activeConvId,
  });

  useEffect(() => {
    if (loadedMessages) setMessages(loadedMessages);
  }, [loadedMessages]);

  useEffect(() => {
    if (!activeConvId) return;

    const handler = (senderIdFromHub: string, content: string) => {
      // Skip own messages — they are already added optimistically
      if (senderIdFromHub === currentUserId) return;
      setMessages((prev) => [...prev, {
        id: crypto.randomUUID(),
        senderId: senderIdFromHub,
        senderDisplayName: 'Other',
        content,
        imageUrl: null,
        isRead: false,
        createdAt: new Date().toISOString(),
      }]);
    };

    startChatConnection().then(() => {
      const conn = getChatConnection();
      conn.invoke('JoinConversation', activeConvId).catch(console.error);
      conn.off('ReceiveMessage'); // remove any stale handlers before adding fresh one
      conn.on('ReceiveMessage', handler);
    });

    return () => {
      const conn = getChatConnection();
      conn.off('ReceiveMessage', handler);
      conn.invoke('LeaveConversation', activeConvId).catch(console.error);
    };
  }, [activeConvId, currentUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage() {
    if (!text.trim() || !activeConvId) return;
    const content = text.trim();
    setText('');
    setSending(true);

    // Optimistic update
    const tempId = crypto.randomUUID();
    setMessages((prev) => [...prev, {
      id: tempId,
      senderId: currentUserId,
      senderDisplayName: 'You',
      content,
      imageUrl: null,
      isRead: true,
      createdAt: new Date().toISOString(),
    }]);

    try {
      // REST call persists to DB and triggers SignalR broadcast to recipients
      await api.post(`/api/v1/conversations/${activeConvId}/messages`, { content });
    } catch (err) {
      console.error(err);
      // Roll back optimistic update on failure
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setText(content);
    } finally {
      setSending(false);
    }
  }

  const activeConv = conversations?.find((c) => c.id === activeConvId);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 h-[calc(100vh-80px)] flex gap-4">
      {/* Conversation list */}
      <aside className="w-72 shrink-0 bg-white rounded-2xl overflow-y-auto">
        <div className="p-4 border-b border-charcoal/10">
          <h2 className="font-display font-semibold text-charcoal">Messages</h2>
        </div>
        {(!conversations || conversations.length === 0) && (
          <p className="text-sm text-charcoal/40 p-4">No conversations yet.</p>
        )}
        {conversations?.map((conv) => (
          <a
            key={conv.id}
            href={`/messages?conversation=${conv.id}`}
            className={`flex gap-3 p-4 hover:bg-charcoal/5 transition-colors ${
              conv.id === activeConvId ? 'bg-charcoal/5' : ''
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-forest/10 flex items-center justify-center text-forest font-medium shrink-0">
              {conv.buyerDisplayName.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-charcoal truncate">{conv.productTitle}</p>
              <p className="text-xs text-charcoal/50 truncate">{conv.buyerDisplayName}</p>
              {conv.unreadCount > 0 && (
                <span className="inline-block mt-1 bg-forest text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {conv.unreadCount}
                </span>
              )}
            </div>
          </a>
        ))}
      </aside>

      {/* Chat area */}
      <main className="flex-1 bg-white rounded-2xl flex flex-col">
        {activeConv ? (
          <>
            <div className="p-4 border-b border-charcoal/10">
              <h2 className="font-medium text-charcoal">{activeConv.productTitle}</h2>
              <p className="text-xs text-charcoal/50">{activeConv.buyerDisplayName}</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => {
                const isMe = msg.senderId === currentUserId;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs px-4 py-2 rounded-2xl text-sm ${
                      isMe ? 'bg-forest text-white' : 'bg-charcoal/5 text-charcoal'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <div className="p-4 border-t border-charcoal/10 flex gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                placeholder="Type a message…"
                className="flex-1 border border-charcoal/20 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest"
              />
              <button
                onClick={sendMessage}
                disabled={sending || !text.trim()}
                className="bg-forest text-white rounded-xl px-5 py-2.5 text-sm font-medium hover:bg-forest/90 disabled:opacity-40 transition-colors"
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-charcoal/40 text-sm">
            Select a conversation to start chatting
          </div>
        )}
      </main>
    </div>
  );
}
