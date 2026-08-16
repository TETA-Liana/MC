'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, ShieldAlert, FileText, MessageCircle } from 'lucide-react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { motherNavItems } from '@/components/layout/mother-nav';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatDateTime } from '@/lib/utils';
import type { MotherProfile, Appointment } from '@/types';

function DashboardContent() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<MotherProfile | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    api.get('/mothers/profile').then(({ data }) => setProfile(data.profile)).catch(() => {});
    api.get('/appointments').then(({ data }) => setAppointments(data.appointments)).catch(() => {});
  }, []);

  const week = profile?.currentWeek ?? 0;
  const upcoming = appointments.filter((a) => a.status === 'APPROVED' || a.status === 'PENDING').slice(0, 3);

  return (
    <DashboardShell navItems={motherNavItems} portalLabel="Mother Portal">
      <h1 className="text-2xl font-extrabold text-slate-900">Welcome, {user?.fullName?.split(' ')[0]} 👋</h1>
      <p className="mt-1 text-slate-500">Here's how your pregnancy journey is going.</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <p className="text-sm font-semibold text-slate-400">Pregnancy progress</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-primary">Week {week}</span>
            <span className="text-sm text-slate-400">of 40</span>
          </div>
          <div className="mt-4"><Progress value={(week / 40) * 100} /></div>
          <div className="mt-4 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-lg font-bold text-slate-900">{profile?.trimester ?? '—'}</p>
              <p className="text-xs text-slate-400">Trimester</p>
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{profile?.weeksRemaining ?? '—'}</p>
              <p className="text-xs text-slate-400">Weeks left</p>
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{profile?.dueDate ? new Date(profile.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '—'}</p>
              <p className="text-xs text-slate-400">Due date</p>
            </div>
          </div>
          {!profile?.lastMenstrualDate && (
            <Link href="/mother/pregnancy" className="mt-4 inline-block text-sm font-semibold text-primary">
              Add your last menstrual date to start tracking →
            </Link>
          )}
        </Card>

        <Card className="flex flex-col items-center justify-center text-center">
          <p className="text-sm font-semibold text-slate-400">Patient ID</p>
          {profile?.qrCode ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.qrCode} alt="Patient QR code" className="mt-3 h-32 w-32" />
          ) : (
            <p className="mt-6 text-sm text-slate-400">QR code generating…</p>
          )}
          <p className="mt-2 text-xs text-slate-400">Show this at hospital check-in</p>
        </Card>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Upcoming appointments</h3>
            <Link href="/mother/appointments" className="text-sm font-semibold text-primary">View all</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-500">No appointments yet. Book one from the hospital directory.</p>
          ) : (
            <div className="space-y-3">
              {upcoming.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{a.hospital?.name}</p>
                    <p className="text-xs text-slate-400">{formatDateTime(a.date)}</p>
                  </div>
                  <Badge status={a.status}>{a.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="mb-3 font-bold text-slate-900">Quick actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/mother/appointments" className="flex flex-col items-center gap-2 rounded-xl border border-slate-100 p-4 text-center hover:bg-slate-50">
              <CalendarCheck className="text-secondary" size={22} />
              <span className="text-xs font-semibold text-slate-700">Book visit</span>
            </Link>
            <Link href="/mother/emergency" className="flex flex-col items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 p-4 text-center hover:bg-rose-100">
              <ShieldAlert className="text-rose-600" size={22} />
              <span className="text-xs font-semibold text-rose-700">Emergency SOS</span>
            </Link>
            <Link href="/mother/records" className="flex flex-col items-center gap-2 rounded-xl border border-slate-100 p-4 text-center hover:bg-slate-50">
              <FileText className="text-secondary" size={22} />
              <span className="text-xs font-semibold text-slate-700">Records</span>
            </Link>
            <Link href="/mother/messages" className="flex flex-col items-center gap-2 rounded-xl border border-slate-100 p-4 text-center hover:bg-slate-50">
              <MessageCircle className="text-secondary" size={22} />
              <span className="text-xs font-semibold text-slate-700">Messages</span>
            </Link>
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}

export default function MotherDashboardPage() {
  return (
    <RequireRole role="MOTHER">
      <DashboardContent />
    </RequireRole>
  );
}
