'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Heart } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useAuth, dashboardPathForRole } from '@/lib/auth-context';
import { apiErrorMessage } from '@/lib/api';
import type { Role } from '@/types';

function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const initialRole = (params.get('role') === 'HOSPITAL' ? 'HOSPITAL' : 'MOTHER') as Role;

  const [role, setRole] = useState<Role>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [hospitalAddress, setHospitalAddress] = useState('');
  const [hospitalCity, setHospitalCity] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload: Record<string, unknown> = { fullName, email, phone, password, role };
      if (role === 'HOSPITAL') {
        payload.hospital = { name: hospitalName, address: hospitalAddress, city: hospitalCity };
      }
      const user = await register(payload);
      if (role === 'HOSPITAL') {
        router.push('/login?pending=1');
        return;
      }
      router.push(dashboardPathForRole(user.role));
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-pink-50/40 px-6 py-12">
      <Card className="w-full max-w-lg">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white">
            <Heart size={20} fill="currentColor" />
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Create your account</h1>
          <p className="text-sm text-slate-500">Join MamaLink as a mother or a healthcare provider</p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          {(['MOTHER', 'HOSPITAL'] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                role === r ? 'bg-white text-primary shadow-sm' : 'text-slate-500'
              }`}
            >
              {r === 'MOTHER' ? 'Pregnant Mother' : 'Hospital / Provider'}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label>Full name</Label>
            <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jane Doe" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Email</Label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+250 700 000 000" />
            </div>
          </div>
          <div>
            <Label>Password</Label>
            <Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          </div>

          {role === 'HOSPITAL' && (
            <div className="space-y-4 rounded-xl bg-secondary-50 p-4">
              <p className="text-xs font-semibold text-secondary-700">Hospital details (subject to admin approval)</p>
              <div>
                <Label>Hospital name</Label>
                <Input required value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Address</Label>
                  <Input required value={hospitalAddress} onChange={(e) => setHospitalAddress(e.target.value)} />
                </div>
                <div>
                  <Label>City</Label>
                  <Input required value={hospitalCity} onChange={(e) => setHospitalCity(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {error && <p className="text-sm text-rose-600">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-primary">Log in</Link>
        </p>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
