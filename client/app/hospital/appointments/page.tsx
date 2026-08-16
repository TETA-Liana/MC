'use client';

import { useEffect, useState } from 'react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { hospitalNavItems } from '@/components/layout/hospital-nav';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import type { Appointment, AppointmentStatus } from '@/types';

const FILTERS: { label: string; value: AppointmentStatus | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

function HospitalAppointmentsContent() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<AppointmentStatus | 'ALL'>('ALL');

  useEffect(() => { load(); }, [filter]);

  async function load() {
    const { data } = await api.get('/appointments', { params: filter !== 'ALL' ? { status: filter } : {} });
    setAppointments(data.appointments);
  }

  async function updateStatus(id: string, status: AppointmentStatus) {
    await api.patch(`/appointments/${id}`, { status });
    load();
  }

  return (
    <DashboardShell navItems={hospitalNavItems} portalLabel="Hospital Portal">
      <h1 className="text-2xl font-extrabold text-slate-900">Appointments</h1>
      <p className="mt-1 text-slate-500">Review and respond to booking requests from mothers.</p>

      <div className="mt-6 max-w-xs">
        <Select value={filter} onChange={(e) => setFilter(e.target.value as AppointmentStatus | 'ALL')}>
          {FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </Select>
      </div>

      <Card className="mt-4">
        {appointments.length === 0 ? (
          <p className="text-sm text-slate-500">No appointments in this filter.</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="font-semibold text-slate-800">{a.mother?.user?.fullName}</p>
                  <p className="text-sm text-slate-500">{formatDateTime(a.date)} {a.reason && `· ${a.reason}`}</p>
                  <p className="text-xs text-slate-400">{a.mother?.user?.phone} · {a.mother?.user?.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={a.status}>{a.status}</Badge>
                  {a.status === 'PENDING' && (
                    <>
                      <Button size="sm" onClick={() => updateStatus(a.id, 'APPROVED')}>Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => updateStatus(a.id, 'REJECTED')}>Reject</Button>
                    </>
                  )}
                  {a.status === 'APPROVED' && (
                    <Button size="sm" variant="secondary" onClick={() => updateStatus(a.id, 'COMPLETED')}>Mark completed</Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}

export default function HospitalAppointmentsPage() {
  return (
    <RequireRole role="HOSPITAL">
      <HospitalAppointmentsContent />
    </RequireRole>
  );
}
