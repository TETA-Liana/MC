'use client';

import { useEffect, useState } from 'react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { motherNavItems } from '@/components/layout/mother-nav';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { api, apiErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { MotherProfile } from '@/types';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function PregnancyContent() {
  const [profile, setProfile] = useState<MotherProfile | null>(null);
  const [form, setForm] = useState({
    bloodGroup: '', address: '', emergencyContactName: '', emergencyContactPhone: '',
    lastMenstrualDate: '', gravida: '', para: '', highRisk: false,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    const { data } = await api.get('/mothers/profile');
    setProfile(data.profile);
    setForm({
      bloodGroup: data.profile.bloodGroup || '',
      address: data.profile.address || '',
      emergencyContactName: data.profile.emergencyContactName || '',
      emergencyContactPhone: data.profile.emergencyContactPhone || '',
      lastMenstrualDate: data.profile.lastMenstrualDate ? data.profile.lastMenstrualDate.slice(0, 10) : '',
      gravida: data.profile.gravida?.toString() || '',
      para: data.profile.para?.toString() || '',
      highRisk: data.profile.highRisk,
    });
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await api.put('/mothers/profile', {
        ...form,
        gravida: form.gravida ? Number(form.gravida) : undefined,
        para: form.para ? Number(form.para) : undefined,
      });
      setMessage('Profile updated successfully.');
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const week = profile?.currentWeek ?? 0;

  return (
    <DashboardShell navItems={motherNavItems} portalLabel="Mother Portal">
      <h1 className="text-2xl font-extrabold text-slate-900">My Pregnancy</h1>
      <p className="mt-1 text-slate-500">Track your progress and keep your health details up to date.</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <p className="text-sm font-semibold text-slate-400">Estimated progress</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-primary">Week {week}</span>
            <span className="text-sm text-slate-400">of 40 · Trimester {profile?.trimester ?? '—'}</span>
          </div>
          <div className="mt-4"><Progress value={(week / 40) * 100} /></div>
          <div className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div><p className="text-slate-400">Due date</p><p className="font-semibold text-slate-800">{profile?.dueDate ? formatDate(profile.dueDate) : '—'}</p></div>
            <div><p className="text-slate-400">Weeks remaining</p><p className="font-semibold text-slate-800">{profile?.weeksRemaining ?? '—'}</p></div>
            <div><p className="text-slate-400">Blood group</p><p className="font-semibold text-slate-800">{profile?.bloodGroup || '—'}</p></div>
          </div>
        </Card>

        <Card className="flex flex-col items-center justify-center text-center">
          {profile?.qrCode ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.qrCode} alt="Patient QR code" className="h-32 w-32" />
          ) : <p className="text-sm text-slate-400">Generating QR…</p>}
          <p className="mt-2 text-xs text-slate-400">Patient identification QR code</p>
        </Card>
      </div>

      <Card className="mt-6">
        <h3 className="mb-4 font-bold text-slate-900">Update your details</h3>
        <form onSubmit={onSave} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Last menstrual date</Label>
            <Input type="date" value={form.lastMenstrualDate} onChange={(e) => setForm((f) => ({ ...f, lastMenstrualDate: e.target.value }))} />
          </div>
          <div>
            <Label>Blood group</Label>
            <Select value={form.bloodGroup} onChange={(e) => setForm((f) => ({ ...f, bloodGroup: e.target.value }))}>
              <option value="">Select…</option>
              {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
            </Select>
          </div>
          <div>
            <Label>Gravida (pregnancies)</Label>
            <Input type="number" min={0} value={form.gravida} onChange={(e) => setForm((f) => ({ ...f, gravida: e.target.value }))} />
          </div>
          <div>
            <Label>Para (births)</Label>
            <Input type="number" min={0} value={form.para} onChange={(e) => setForm((f) => ({ ...f, para: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <Label>Home address</Label>
            <Input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          </div>
          <div>
            <Label>Emergency contact name</Label>
            <Input value={form.emergencyContactName} onChange={(e) => setForm((f) => ({ ...f, emergencyContactName: e.target.value }))} />
          </div>
          <div>
            <Label>Emergency contact phone</Label>
            <Input value={form.emergencyContactPhone} onChange={(e) => setForm((f) => ({ ...f, emergencyContactPhone: e.target.value }))} />
          </div>

          {message && <p className="text-sm text-emerald-600 sm:col-span-2">{message}</p>}
          {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
          </div>
        </form>
      </Card>
    </DashboardShell>
  );
}

export default function PregnancyPage() {
  return (
    <RequireRole role="MOTHER">
      <PregnancyContent />
    </RequireRole>
  );
}
