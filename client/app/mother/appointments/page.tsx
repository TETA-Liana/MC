'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { motherNavItems } from '@/components/layout/mother-nav';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api, apiErrorMessage } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import type { Appointment, Hospital } from '@/types';

function AppointmentsContent() {
  const searchParams = useSearchParams();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [form, setForm] = useState({ hospitalId: searchParams.get('hospitalId') || '', date: '', reason: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    api.get('/hospitals').then(({ data }) => setHospitals(data.hospitals));
    loadAppointments();
  }, []);

  async function loadAppointments() {
    const { data } = await api.get('/appointments');
    setAppointments(data.appointments);
  }

  async function onBook(e: React.FormEvent) {
    e.preventDefault();
    setBooking(true);
    setError('');
    setMessage('');
    try {
      await api.post('/appointments', form);
      setMessage('Appointment requested! You will be notified once the hospital responds.');
      setForm({ hospitalId: '', date: '', reason: '' });
      loadAppointments();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBooking(false);
    }
  }

  async function cancelAppointment(id: string) {
    await api.patch(`/appointments/${id}`, { status: 'CANCELLED' });
    loadAppointments();
  }

  return (
    <DashboardShell navItems={motherNavItems} portalLabel="Mother Portal">
      <h1 className="text-2xl font-extrabold text-slate-900">Appointments</h1>
      <p className="mt-1 text-slate-500">Book a visit and track responses from your hospital.</p>

      <Card className="mt-6">
        <h3 className="mb-4 font-bold text-slate-900">Book a new appointment</h3>
        <form onSubmit={onBook} className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label>Hospital</Label>
            <Select required value={form.hospitalId} onChange={(e) => setForm((f) => ({ ...f, hospitalId: e.target.value }))}>
              <option value="">Select a hospital…</option>
              {hospitals.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Date & time</Label>
            <Input required type="datetime-local" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
          </div>
          <div>
            <Label>Reason (optional)</Label>
            <Input value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} placeholder="Routine checkup" />
          </div>
          {message && <p className="text-sm text-emerald-600 sm:col-span-3">{message}</p>}
          {error && <p className="text-sm text-rose-600 sm:col-span-3">{error}</p>}
          <div className="sm:col-span-3">
            <Button type="submit" disabled={booking}>{booking ? 'Booking…' : 'Request appointment'}</Button>
          </div>
        </form>
      </Card>

      <Card className="mt-6">
        <h3 className="mb-4 font-bold text-slate-900">Appointment history</h3>
        {appointments.length === 0 ? (
          <p className="text-sm text-slate-500">No appointments booked yet.</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="font-semibold text-slate-800">{a.hospital?.name}</p>
                  <p className="text-sm text-slate-500">{formatDateTime(a.date)} {a.reason && `· ${a.reason}`}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge status={a.status}>{a.status}</Badge>
                  {a.status === 'PENDING' && (
                    <Button size="sm" variant="outline" onClick={() => cancelAppointment(a.id)}>Cancel</Button>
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

export default function AppointmentsPage() {
  return (
    <RequireRole role="MOTHER">
      <Suspense>
        <AppointmentsContent />
      </Suspense>
    </RequireRole>
  );
}
