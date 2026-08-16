'use client';

import { useEffect, useState } from 'react';
import { FileText, Download } from 'lucide-react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { motherNavItems } from '@/components/layout/mother-nav';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { MedicalRecord } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const FILE_BASE = API_BASE.replace(/\/api$/, '');

function RecordsContent() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);

  useEffect(() => {
    api.get('/medical-records').then(({ data }) => setRecords(data.records));
  }, []);

  async function exportPDF() {
    const res = await api.get('/medical-records/export/pdf', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mamalink-medical-records.pdf';
    link.click();
    window.URL.revokeObjectURL(url);
  }

  return (
    <DashboardShell navItems={motherNavItems} portalLabel="Mother Portal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Medical Records</h1>
          <p className="mt-1 text-slate-500">Uploaded by your hospital and care team.</p>
        </div>
        <Button variant="secondary" onClick={exportPDF}>
          <Download size={16} /> Export as PDF
        </Button>
      </div>

      <div className="mt-6 space-y-4">
        {records.length === 0 && (
          <Card className="text-center text-sm text-slate-500">No medical records uploaded yet.</Card>
        )}
        {records.map((r) => (
          <Card key={r.id} className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary-50 text-secondary">
              <FileText size={20} />
            </span>
            <div className="flex-1">
              <p className="font-semibold text-slate-800">{r.title}</p>
              <p className="text-sm text-slate-500">{r.hospital?.name} · {formatDate(r.createdAt)}</p>
              {r.description && <p className="mt-1 text-sm text-slate-600">{r.description}</p>}
              <a
                href={`${FILE_BASE}${r.fileUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm font-semibold text-primary"
              >
                View file →
              </a>
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}

export default function RecordsPage() {
  return (
    <RequireRole role="MOTHER">
      <RecordsContent />
    </RequireRole>
  );
}
