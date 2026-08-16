'use client';

import { useEffect, useState } from 'react';
import { UploadCloud, FileText } from 'lucide-react';
import { RequireRole } from '@/components/layout/require-role';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { hospitalNavItems } from '@/components/layout/hospital-nav';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { api, apiErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { MotherProfile, MedicalRecord } from '@/types';

function HospitalRecordsContent() {
  const [mothers, setMothers] = useState<MotherProfile[]>([]);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [motherId, setMotherId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/mothers/patients').then(({ data }) => setMothers(data.mothers));
  }, []);

  useEffect(() => {
    if (motherId) {
      api.get('/medical-records', { params: { motherId } }).then(({ data }) => setRecords(data.records));
    } else {
      setRecords([]);
    }
  }, [motherId]);

  async function onUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError('Please choose a file to upload.');
      return;
    }
    setUploading(true);
    setError('');
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('motherId', motherId);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('file', file);
      await api.post('/medical-records', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMessage('Record uploaded successfully.');
      setTitle('');
      setDescription('');
      setFile(null);
      const { data } = await api.get('/medical-records', { params: { motherId } });
      setRecords(data.records);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  return (
    <DashboardShell navItems={hospitalNavItems} portalLabel="Hospital Portal">
      <h1 className="text-2xl font-extrabold text-slate-900">Medical Records</h1>
      <p className="mt-1 text-slate-500">Upload scans, lab results, and notes for your patients.</p>

      <Card className="mt-6">
        <h3 className="mb-4 font-bold text-slate-900">Upload a new record</h3>
        <form onSubmit={onUpload} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>Patient</Label>
            <Select required value={motherId} onChange={(e) => setMotherId(e.target.value)}>
              <option value="">Select a patient…</option>
              {mothers.map((m) => <option key={m.id} value={m.id}>{m.user?.fullName}</option>)}
            </Select>
          </div>
          <div>
            <Label>Title</Label>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ultrasound scan — week 20" />
          </div>
          <div>
            <Label>File (PDF, PNG, JPG, DOC)</Label>
            <input
              type="file"
              required
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="input file:mr-3 file:rounded-lg file:border-0 file:bg-primary-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-primary"
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Notes (optional)</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          {message && <p className="text-sm text-emerald-600 sm:col-span-2">{message}</p>}
          {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={uploading}>
              <UploadCloud size={16} /> {uploading ? 'Uploading…' : 'Upload record'}
            </Button>
          </div>
        </form>
      </Card>

      {motherId && (
        <Card className="mt-6">
          <h3 className="mb-4 font-bold text-slate-900">Records for this patient</h3>
          {records.length === 0 ? (
            <p className="text-sm text-slate-500">No records uploaded yet.</p>
          ) : (
            <div className="space-y-3">
              {records.map((r) => (
                <div key={r.id} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                  <FileText size={18} className="text-secondary" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{r.title}</p>
                    <p className="text-xs text-slate-400">{formatDate(r.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </DashboardShell>
  );
}

export default function HospitalRecordsPage() {
  return (
    <RequireRole role="HOSPITAL">
      <HospitalRecordsContent />
    </RequireRole>
  );
}
