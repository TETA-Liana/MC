'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { MapPin, Phone, Stethoscope } from 'lucide-react';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api, apiErrorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { Hospital, Doctor } from '@/types';

export default function HospitalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [hospital, setHospital] = useState<(Hospital & { doctors: Doctor[] }) | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/hospitals/${id}`)
      .then(({ data }) => setHospital(data.hospital))
      .catch((err) => setError(apiErrorMessage(err)));
  }, [id]);

  return (
    <div className="min-h-screen">
      <PublicNav />
      <section className="px-6 py-12">
        <div className="mx-auto max-w-4xl">
          {error && <p className="text-sm text-rose-600">{error}</p>}
          {!hospital && !error && <p className="text-sm text-slate-400">Loading hospital…</p>}

          {hospital && (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-extrabold text-slate-900">{hospital.name}</h1>
                  <p className="mt-2 flex items-center gap-1.5 text-slate-500">
                    <MapPin size={16} /> {hospital.address}, {hospital.city}
                  </p>
                  {hospital.phone && (
                    <p className="mt-1 flex items-center gap-1.5 text-slate-500">
                      <Phone size={16} /> {hospital.phone}
                    </p>
                  )}
                </div>
                {user?.role === 'MOTHER' ? (
                  <Link href={`/mother/appointments?hospitalId=${hospital.id}`}>
                    <Button>Book an appointment</Button>
                  </Link>
                ) : !user ? (
                  <Link href="/register"><Button>Sign up to book</Button></Link>
                ) : null}
              </div>

              {hospital.description && (
                <Card className="mt-6">
                  <p className="text-slate-600">{hospital.description}</p>
                </Card>
              )}

              <h2 className="mt-10 flex items-center gap-2 text-xl font-bold text-slate-900">
                <Stethoscope size={20} className="text-secondary" /> Doctors & Midwives
              </h2>
              {hospital.doctors.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No staff listed yet.</p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {hospital.doctors.map((d) => (
                    <Card key={d.id}>
                      <p className="font-semibold text-slate-900">{d.fullName}</p>
                      <p className="text-sm text-slate-500">{d.specialty || 'General Practitioner'}</p>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
