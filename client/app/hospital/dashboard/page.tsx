'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, CalendarClock, CalendarCheck, ShieldAlert, Stethoscope } from 'lucide-react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { hospitalNavItems } from '@/components/layout/hospital-nav';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatDateTime } from '@/lib/utils';
import type { Appointment } from '@/types';

interface Stats {
  patientCount: number;
  pendingAppointments: number;
  upcomingAppointments: number;
  openEmergencies: number;
  doctorCount: number;
}

function HospitalDashboardContent() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Appointment[]>([]);

  useEffect(() => {
    api.get('/hospitals/me/stats').then(({ data }) => setStats(data.stats));
    api.get('/appointments', { params: { status: 'PENDING' } }).then(({ data }) => setRecent(data.appointments.slice(0, 5)));
  }, []);

  const cards = [
    { label: 'Patients', value: stats?.patientCount, icon: Users, color: 'text-primary bg-primary-50' },
    { label: 'Pending requests', value: stats?.pendingAppointments, icon: CalendarClock, color: 'text-amber-600 bg-amber-50' },
    { label: 'Upcoming visits', value: stats?.upcomingAppointments, icon: CalendarCheck, color: 'text-secondary bg-secondary-50' },
    { label: 'Open emergencies', value: stats?.openEmergencies, icon: ShieldAlert, color: 'text-rose-600 bg-rose-50' },
    { label: 'Doctors', value: stats?.doctorCount, icon: Stethoscope, color: 'text-emerald-600 bg-emerald-50' },
  ];

  return (
    <DashboardShell navItems={hospitalNavItems} portalLabel="Hospital Portal">
      <h1 className="text-2xl font-extrabold text-slate-900">Welcome, {user?.fullName}</h1>
      <p className="mt-1 text-slate-500">Here's an overview of your hospital's activity.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Card key={c.label}>
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.color}`}>
              <c.icon size={20} />
            </span>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">{c.value ?? '—'}</p>
            <p className="text-sm text-slate-500">{c.label}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">Pending appointment requests</h3>
          <Link href="/hospital/appointments" className="text-sm font-semibold text-primary">View all</Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-slate-500">No pending requests right now.</p>
        ) : (
          <div className="space-y-3">
            {recent.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="font-semibold text-slate-800">{a.mother?.user?.fullName}</p>
                  <p className="text-sm text-slate-500">{formatDateTime(a.date)}</p>
                </div>
                <Badge status={a.status}>{a.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}

export default function HospitalDashboardPage() {
  return (
    <RequireRole role="HOSPITAL">
      <HospitalDashboardContent />
    </RequireRole>
  );
}
