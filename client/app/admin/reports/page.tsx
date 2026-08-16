'use client';

import { useEffect, useState } from 'react';
import { Megaphone, Trash2 } from 'lucide-react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { adminNavItems } from '@/components/layout/admin-nav';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { api, apiErrorMessage } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import type { Analytics } from '@/types';

interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: 'ALL' | 'MOTHERS' | 'HOSPITALS';
  createdAt: string;
}

function AdminReportsContent() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState<'ALL' | 'MOTHERS' | 'HOSPITALS'>('ALL');
  const [error, setError] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    api.get('/admin/analytics').then(({ data }) => setAnalytics(data.analytics));
    loadAnnouncements();
  }, []);

  async function loadAnnouncements() {
    const { data } = await api.get('/admin/announcements');
    setAnnouncements(data.announcements);
  }

  async function postAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setPosting(true);
    setError('');
    try {
      await api.post('/admin/announcements', { title, body, audience });
      setTitle('');
      setBody('');
      loadAnnouncements();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setPosting(false);
    }
  }

  async function removeAnnouncement(id: string) {
    await api.delete(`/admin/announcements/${id}`);
    loadAnnouncements();
  }

  return (
    <DashboardShell navItems={adminNavItems} portalLabel="Admin Panel">
      <h1 className="text-2xl font-extrabold text-slate-900">Reports & Announcements</h1>
      <p className="mt-1 text-slate-500">Platform-wide summary and system-wide notices.</p>

      <Card className="mt-6">
        <h3 className="mb-4 font-bold text-slate-900">Summary report</h3>
        <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div><p className="text-slate-400">Mothers</p><p className="text-lg font-bold text-slate-800">{analytics?.totalMothers ?? '—'}</p></div>
          <div><p className="text-slate-400">Hospitals</p><p className="text-lg font-bold text-slate-800">{analytics?.totalHospitals ?? '—'}</p></div>
          <div><p className="text-slate-400">Appointments</p><p className="text-lg font-bold text-slate-800">{analytics?.totalAppointments ?? '—'}</p></div>
          <div><p className="text-slate-400">Completed</p><p className="text-lg font-bold text-slate-800">{analytics?.completedAppointments ?? '—'}</p></div>
        </div>
      </Card>

      <Card className="mt-6">
        <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
          <Megaphone size={18} className="text-primary" /> Post an announcement
        </h3>
        <form onSubmit={postAnnouncement} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Title</Label>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <Label>Audience</Label>
            <Select value={audience} onChange={(e) => setAudience(e.target.value as typeof audience)}>
              <option value="ALL">Everyone</option>
              <option value="MOTHERS">Mothers only</option>
              <option value="HOSPITALS">Hospitals only</option>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label>Message</Label>
            <Textarea required value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={posting}>{posting ? 'Posting…' : 'Post announcement'}</Button>
          </div>
        </form>
      </Card>

      <Card className="mt-6">
        <h3 className="mb-4 font-bold text-slate-900">Active announcements</h3>
        {announcements.length === 0 ? (
          <p className="text-sm text-slate-500">No announcements posted yet.</p>
        ) : (
          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="font-semibold text-slate-800">{a.title} <span className="ml-2 badge bg-secondary-100 text-secondary-600">{a.audience}</span></p>
                  <p className="text-sm text-slate-600">{a.body}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatDateTime(a.createdAt)}</p>
                </div>
                <button onClick={() => removeAnnouncement(a.id)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}

export default function AdminReportsPage() {
  return (
    <RequireRole role="ADMIN">
      <AdminReportsContent />
    </RequireRole>
  );
}
