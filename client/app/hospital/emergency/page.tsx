'use client';

import { useEffect, useState } from 'react';
import { ShieldAlert, MapPin, Phone } from 'lucide-react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { hospitalNavItems } from '@/components/layout/hospital-nav';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import type { EmergencyRequest } from '@/types';

function HospitalEmergencyContent() {
  const [emergencies, setEmergencies] = useState<EmergencyRequest[]>([]);

  useEffect(() => { load(); }, []);

  async function load() {
    const { data } = await api.get('/emergency');
    setEmergencies(data.emergencies);
  }

  async function updateStatus(id: string, status: string) {
    await api.patch(`/emergency/${id}`, { status });
    load();
  }

  return (
    <DashboardShell navItems={hospitalNavItems} portalLabel="Hospital Portal">
      <h1 className="text-2xl font-extrabold text-slate-900">Emergency Requests</h1>
      <p className="mt-1 text-slate-500">Respond quickly to SOS alerts from your patients.</p>

      <div className="mt-6 space-y-4">
        {emergencies.length === 0 && (
          <Card className="text-center text-sm text-slate-500">No emergency requests right now.</Card>
        )}
        {emergencies.map((e) => (
          <Card key={e.id} className={e.status === 'OPEN' ? 'border-2 border-rose-200' : ''}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                  <ShieldAlert size={20} />
                </span>
                <div>
                  <p className="font-bold text-slate-900">{e.mother?.user?.fullName}</p>
                  <p className="text-sm text-slate-600">{e.message || 'No description provided'}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                    <Phone size={12} /> {e.mother?.user?.phone || 'No phone on file'}
                  </p>
                  {e.latitude && e.longitude && (
                    <a
                      href={`https://maps.google.com/?q=${e.latitude},${e.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-secondary-600"
                    >
                      <MapPin size={12} /> View location on map
                    </a>
                  )}
                  <p className="mt-1 text-xs text-slate-400">{formatDateTime(e.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge status={e.status}>{e.status}</Badge>
                {e.status === 'OPEN' && (
                  <Button size="sm" onClick={() => updateStatus(e.id, 'ACKNOWLEDGED')}>Acknowledge</Button>
                )}
                {e.status === 'ACKNOWLEDGED' && (
                  <Button size="sm" variant="secondary" onClick={() => updateStatus(e.id, 'RESOLVED')}>Mark resolved</Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}

export default function HospitalEmergencyPage() {
  return (
    <RequireRole role="HOSPITAL">
      <HospitalEmergencyContent />
    </RequireRole>
  );
}
