'use client';

import { useEffect, useState } from 'react';
import { Users, Download } from 'lucide-react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { hospitalNavItems } from '@/components/layout/hospital-nav';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { MotherProfile } from '@/types';

function PatientsContent() {
  const [mothers, setMothers] = useState<MotherProfile[]>([]);

  useEffect(() => {
    api.get('/mothers/patients').then(({ data }) => setMothers(data.mothers));
  }, []);

  async function exportPDF(motherId: string) {
    const res = await api.get(`/medical-records/export/pdf/${motherId}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = `patient-${motherId}-records.pdf`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  return (
    <DashboardShell navItems={hospitalNavItems} portalLabel="Hospital Portal">
      <h1 className="text-2xl font-extrabold text-slate-900">Patients</h1>
      <p className="mt-1 text-slate-500">Mothers linked to your hospital.</p>

      <Card className="mt-6">
        {mothers.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <Users size={16} /> No patients linked to your hospital yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400">
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Contact</th>
                  <th className="pb-3 font-medium">Blood group</th>
                  <th className="pb-3 font-medium">Due date</th>
                  <th className="pb-3 font-medium">Risk</th>
                  <th className="pb-3 font-medium">Since</th>
                  <th className="pb-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {mothers.map((m) => (
                  <tr key={m.id} className="border-b border-slate-50">
                    <td className="py-3 font-semibold text-slate-800">{m.user?.fullName}</td>
                    <td className="py-3 text-slate-500">{m.user?.email}<br />{m.user?.phone}</td>
                    <td className="py-3 text-slate-500">{m.bloodGroup || '—'}</td>
                    <td className="py-3 text-slate-500">{m.dueDate ? formatDate(m.dueDate) : '—'}</td>
                    <td className="py-3">{m.highRisk ? <Badge status="REJECTED">High risk</Badge> : <Badge status="APPROVED">Normal</Badge>}</td>
                    <td className="py-3 text-slate-500">{formatDate((m as unknown as { createdAt: string }).createdAt || new Date())}</td>
                    <td className="py-3">
                      <Button size="sm" variant="outline" onClick={() => exportPDF(m.id)}>
                        <Download size={14} /> PDF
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

export default function PatientsPage() {
  return (
    <RequireRole role="HOSPITAL">
      <PatientsContent />
    </RequireRole>
  );
}
