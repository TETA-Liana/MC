'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth, dashboardPathForRole } from '@/lib/auth-context';

export function PublicNav() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-pink-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white">
            <Heart size={18} fill="currentColor" />
          </span>
          MamaLink
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <Link href="/hospitals" className="hover:text-primary">Hospital Directory</Link>
          <Link href="/about" className="hover:text-primary">About</Link>
          <Link href="/contact" className="hover:text-primary">Contact</Link>
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <Link href={dashboardPathForRole(user.role)}>
              <Button size="sm">Go to Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-semibold text-slate-600 hover:text-primary">
                Log in
              </Link>
              <Link href="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
