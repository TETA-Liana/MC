'use client';

import { useEffect, useState } from 'react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { adminNavItems } from '@/components/layout/admin-nav';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { api } from '@/lib/api';
import type { Hospital, HospitalStatus } from '@/types';

const FILTERS: { label: string; value: HospitalStatus | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Suspended', value: 'SUSPENDED' },
];

function AdminHospitalsContent() {
  const [hospitals, setHospitals] = useState<(Hospital & { user: { fullName: string; email: string } })[]>([]);
  const [filter, setFilter] = useState<HospitalStatus | 'ALL'>('PENDING');

  useEffect(() => { load(); }, [filter]);

  async function load() {
    const { data } = await api.get('/admin/hospitals', { params: filter !== 'ALL' ? { status: filter } : {} });
    setHospitals(data.hospitals);
  }

  async function updateStatus(id: string, status: HospitalStatus) {
    await api.patch(`/admin/hospitals/${id}/status`, { status });
    load();
  }

  return (
    <DashboardShell navItems={adminNavItems} portalLabel="Admin Panel">
      <h1 className="text-2xl font-extrabold text-slate-900">Hospitals</h1>
      <p className="mt-1 text-slate-500">Approve new hospital applications and manage existing ones.</p>

      <div className="mt-6 max-w-xs">
        <Select value={filter} onChange={(e) => setFilter(e.target.value as HospitalStatus | 'ALL')}>
          {FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </Select>
      </div>

      <div className="mt-4 space-y-4">
        {hospitals.length === 0 && (
          <Card className="text-center text-sm text-slate-500">No hospitals in this filter.</Card>
        )}
        {hospitals.map((h) => (
          <Card key={h.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-bold text-slate-900">{h.name}</p>
                <p className="text-sm text-slate-500">{h.address}, {h.city}</p>
                <p className="text-xs text-slate-400">{h.user?.fullName} · {h.user?.email}</p>
                {h.description && <p className="mt-2 text-sm text-slate-600">{h.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                <Badge status={h.status}>{h.status}</Badge>
                {h.status === 'PENDING' && (
                  <>
                    <Button size="sm" onClick={() => updateStatus(h.id, 'APPROVED')}>Approve</Button>
                    <Button size="sm" variant="danger" onClick={() => updateStatus(h.id, 'REJECTED')}>Reject</Button>
                  </>
                )}
                {h.status === 'APPROVED' && (
                  <Button size="sm" variant="outline" onClick={() => updateStatus(h.id, 'SUSPENDED')}>Suspend</Button>
                )}
                {h.status === 'SUSPENDED' && (
                  <Button size="sm" onClick={() => updateStatus(h.id, 'APPROVED')}>Reinstate</Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}

export default function AdminHospitalsPage() {
  return (
    <RequireRole role="ADMIN">
      <AdminHospitalsContent />
    </RequireRole>
  );
}
