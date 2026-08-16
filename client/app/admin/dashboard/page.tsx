'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Users, Building2, CalendarCheck, ShieldAlert, MessageCircle } from 'lucide-react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { adminNavItems } from '@/components/layout/admin-nav';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import type { Analytics } from '@/types';

function AdminDashboardContent() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  useEffect(() => {
    api.get('/admin/analytics').then(({ data }) => setAnalytics(data.analytics));
  }, []);

  const chartData = analytics
    ? Object.entries(analytics.registrationsByMonth).map(([month, count]) => ({ month, count }))
    : [];

  const cards = [
    { label: 'Total Mothers', value: analytics?.totalMothers, icon: Users, color: 'text-primary bg-primary-50' },
    { label: 'Approved Hospitals', value: analytics?.approvedHospitals, icon: Building2, color: 'text-secondary bg-secondary-50' },
    { label: 'Pending Hospitals', value: analytics?.pendingHospitals, icon: Building2, color: 'text-amber-600 bg-amber-50' },
    { label: 'Total Appointments', value: analytics?.totalAppointments, icon: CalendarCheck, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Open Emergencies', value: analytics?.openEmergencies, icon: ShieldAlert, color: 'text-rose-600 bg-rose-50' },
    { label: 'Messages Sent', value: analytics?.totalMessages, icon: MessageCircle, color: 'text-slate-600 bg-slate-100' },
  ];

  return (
    <DashboardShell navItems={adminNavItems} portalLabel="Admin Panel">
      <h1 className="text-2xl font-extrabold text-slate-900">Analytics Dashboard</h1>
      <p className="mt-1 text-slate-500">Platform-wide overview of registrations, hospitals, and activity.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
        <h3 className="mb-4 font-bold text-slate-900">Mother registrations (last 6 months)</h3>
        {chartData.length === 0 ? (
          <p className="text-sm text-slate-500">Not enough data yet.</p>
        ) : (
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#EC4899" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card className="mt-6">
        <h3 className="mb-4 font-bold text-slate-900">Appointment breakdown</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-extrabold text-amber-600">{analytics?.pendingAppointments ?? '—'}</p>
            <p className="text-sm text-slate-500">Pending</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-emerald-600">{analytics?.completedAppointments ?? '—'}</p>
            <p className="text-sm text-slate-500">Completed (deliveries tracked)</p>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-secondary-600">{analytics?.totalAppointments ?? '—'}</p>
            <p className="text-sm text-slate-500">Total booked</p>
          </div>
        </div>
      </Card>
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <RequireRole role="ADMIN">
      <AdminDashboardContent />
    </RequireRole>
  );
}
