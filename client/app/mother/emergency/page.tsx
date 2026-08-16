'use client';

import { useEffect, useState } from 'react';
import { ShieldAlert, MapPin } from 'lucide-react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { motherNavItems } from '@/components/layout/mother-nav';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api, apiErrorMessage } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import type { EmergencyRequest } from '@/types';

function EmergencyContent() {
  const [message, setMessage] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [history, setHistory] = useState<EmergencyRequest[]>([]);

  useEffect(() => {
    loadHistory();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, []);

  async function loadHistory() {
    const { data } = await api.get('/emergency');
    setHistory(data.emergencies);
  }

  async function sendSOS() {
    setSending(true);
    setError('');
    setSuccess('');
    try {
      await api.post('/emergency', {
        message,
        latitude: location?.lat,
        longitude: location?.lng,
      });
      setSuccess('Your emergency request has been sent to your hospital.');
      setMessage('');
      loadHistory();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <DashboardShell navItems={motherNavItems} portalLabel="Mother Portal">
      <h1 className="text-2xl font-extrabold text-slate-900">Emergency SOS</h1>
      <p className="mt-1 text-slate-500">Send an urgent alert to your linked hospital.</p>

      <Card className="mt-6 border-2 border-rose-100 bg-rose-50/60">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 text-white">
            <ShieldAlert size={24} />
          </span>
          <div>
            <p className="font-bold text-rose-700">In a life-threatening emergency, call your local emergency number immediately.</p>
            <p className="text-sm text-rose-600">This SOS notifies your hospital, but is not a substitute for emergency services.</p>
          </div>
        </div>

        <div className="mt-5">
          <Textarea
            placeholder="Describe what's happening (optional)…"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <MapPin size={14} /> {location ? 'Your location will be shared' : 'Location not available — enable location access for faster help'}
          </p>
          {success && <p className="mt-2 text-sm text-emerald-600">{success}</p>}
          {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
          <Button variant="danger" size="lg" className="mt-4 w-full" onClick={sendSOS} disabled={sending}>
            {sending ? 'Sending SOS…' : '🚨 Send Emergency SOS'}
          </Button>
        </div>
      </Card>

      <Card className="mt-6">
        <h3 className="mb-4 font-bold text-slate-900">Request history</h3>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">No emergency requests sent yet.</p>
        ) : (
          <div className="space-y-3">
            {history.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-700">{h.message || 'No description provided'}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(h.createdAt)}</p>
                </div>
                <Badge status={h.status}>{h.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}

export default function EmergencyPage() {
  return (
    <RequireRole role="MOTHER">
      <EmergencyContent />
    </RequireRole>
  );
}
