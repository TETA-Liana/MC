'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, MapPin, Phone, Stethoscope } from 'lucide-react';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api, apiErrorMessage } from '@/lib/api';
import type { Hospital } from '@/types';

export default function HospitalDirectoryPage() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timeout = setTimeout(() => fetchHospitals(), 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function fetchHospitals() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/hospitals', { params: search ? { search } : {} });
      setHospitals(data.hospitals);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <PublicNav />
      <section className="px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-extrabold text-slate-900">Hospital Directory</h1>
          <p className="mt-2 text-slate-600">Search approved hospitals and healthcare providers near you.</p>

          <div className="relative mt-6 max-w-md">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              className="pl-10"
              placeholder="Search by hospital name or city…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {error && <p className="mt-6 text-sm text-rose-600">{error}</p>}
          {loading && <p className="mt-6 text-sm text-slate-400">Searching hospitals…</p>}

          {!loading && hospitals.length === 0 && !error && (
            <Card className="mt-8 text-center text-sm text-slate-500">
              No hospitals match your search yet. Try a different name or city.
            </Card>
          )}

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {hospitals.map((h) => (
              <Link key={h.id} href={`/hospitals/${h.id}`}>
                <Card className="h-full transition hover:shadow-md">
                  <h3 className="font-bold text-slate-900">{h.name}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                    <MapPin size={14} /> {h.address}, {h.city}
                  </p>
                  {h.phone && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                      <Phone size={14} /> {h.phone}
                    </p>
                  )}
                  {h.description && <p className="mt-3 text-sm text-slate-600 line-clamp-2">{h.description}</p>}
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-secondary-600">
                    <Stethoscope size={14} /> {h._count?.doctors ?? 0} doctors on staff
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
