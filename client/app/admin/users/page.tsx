'use client';

import { useEffect, useState } from 'react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { adminNavItems } from '@/components/layout/admin-nav';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { MotherProfile } from '@/types';

function AdminUsersContent() {
  const [mothers, setMothers] = useState<MotherProfile[]>([]);

  useEffect(() => { load(); }, []);

  async function load() {
    const { data } = await api.get('/admin/mothers');
    setMothers(data.mothers);
  }

  async function toggleActive(userId: string) {
    await api.patch(`/admin/users/${userId}/toggle-active`);
    load();
  }

  return (
    <DashboardShell navItems={adminNavItems} portalLabel="Admin Panel">
      <h1 className="text-2xl font-extrabold text-slate-900">Users — Mothers</h1>
      <p className="mt-1 text-slate-500">Manage all registered mothers on the platform.</p>

      <Card className="mt-6">
        {mothers.length === 0 ? (
          <p className="text-sm text-slate-500">No mothers registered yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400">
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Hospital</th>
                  <th className="pb-3 font-medium">Joined</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {mothers.map((m: any) => (
                  <tr key={m.id} className="border-b border-slate-50">
                    <td className="py-3 font-semibold text-slate-800">{m.user?.fullName}</td>
                    <td className="py-3 text-slate-500">{m.user?.email}</td>
                    <td className="py-3 text-slate-500">{m.hospital?.name || '—'}</td>
                    <td className="py-3 text-slate-500">{formatDate(m.createdAt)}</td>
                    <td className="py-3">
                      <Badge status={m.user?.isActive ? 'APPROVED' : 'SUSPENDED'}>
                        {m.user?.isActive ? 'Active' : 'Deactivated'}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <Button size="sm" variant="outline" onClick={() => toggleActive(m.user?.id)}>
                        {m.user?.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return (
    <RequireRole role="ADMIN">
      <AdminUsersContent />
    </RequireRole>
  );
}
