'use client';

import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { motherNavItems } from '@/components/layout/mother-nav';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatDateTime } from '@/lib/utils';
import type { Conversation, Message, MotherProfile } from '@/types';

function MessagesContent() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (activeUserId) loadThread(activeUserId);
  }, [activeUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function loadConversations() {
    const { data } = await api.get('/messages');
    setConversations(data.conversations);
    if (!activeUserId && data.conversations[0]) setActiveUserId(data.conversations[0].otherUserId);
    if (data.conversations.length === 0) {
      // fall back to the mother's linked hospital contact
      const { data: profileData } = await api.get('/mothers/profile').catch(() => ({ data: null }));
      const profile: MotherProfile | null = profileData?.profile;
      if (profile?.hospital) {
        // We don't have the hospital's userId directly on the public shape; conversations will populate after first message.
      }
    }
  }

  async function loadThread(userId: string) {
    const { data } = await api.get(`/messages/${userId}`);
    setMessages(data.messages);
  }

  async function send() {
    if (!text.trim() || !activeUserId) return;
    await api.post('/messages', { receiverId: activeUserId, content: text });
    setText('');
    loadThread(activeUserId);
    loadConversations();
  }

  return (
    <DashboardShell navItems={motherNavItems} portalLabel="Mother Portal">
      <h1 className="text-2xl font-extrabold text-slate-900">Messages</h1>
      <p className="mt-1 text-slate-500">Chat directly with your healthcare provider.</p>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        <Card className="md:col-span-1">
          <h3 className="mb-3 font-bold text-slate-900">Conversations</h3>
          {conversations.length === 0 ? (
            <p className="text-sm text-slate-500">
              No conversations yet. Book an appointment, then your hospital will appear here once they message you.
            </p>
          ) : (
            <div className="space-y-1">
              {conversations.map((c) => (
                <button
                  key={c.conversationId}
                  onClick={() => setActiveUserId(c.otherUserId)}
                  className={`w-full rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    activeUserId === c.otherUserId ? 'bg-primary-50 text-primary-700' : 'hover:bg-slate-50'
                  }`}
                >
                  <p className="font-semibold">{c.otherUser?.fullName}</p>
                  <p className="truncate text-xs text-slate-400">{c.lastMessage.content}</p>
                </button>
              ))}
            </div>
          )}
        </Card>

        <Card className="flex flex-col md:col-span-2">
          {!activeUserId ? (
            <p className="m-auto text-sm text-slate-400">Select a conversation to start chatting.</p>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto" style={{ maxHeight: 420 }}>
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.senderId === user?.id ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-xs rounded-2xl px-4 py-2 text-sm ${
                        m.senderId === user?.id ? 'bg-primary text-white' : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {m.content}
                      <p className="mt-1 text-[10px] opacity-70">{formatDateTime(m.createdAt)}</p>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <div className="mt-4 flex gap-2">
                <input
                  className="input"
                  placeholder="Type a message…"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && send()}
                />
                <Button onClick={send}><Send size={16} /></Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </DashboardShell>
  );
}

export default function MessagesPage() {
  return (
    <RequireRole role="MOTHER">
      <MessagesContent />
    </RequireRole>
  );
}
