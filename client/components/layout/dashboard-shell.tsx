'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, LogOut, type LucideIcon } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export function DashboardShell({
  navItems,
  children,
  portalLabel,
}: {
  navItems: NavItem[];
  children: React.ReactNode;
  portalLabel: string;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-2 px-6 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white">
            <Heart size={18} fill="currentColor" />
          </span>
          <div>
            <p className="text-sm font-extrabold leading-tight text-slate-900">MamaLink</p>
            <p className="text-xs text-slate-400">{portalLabel}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  active ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-100'
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <p className="truncate text-sm font-semibold text-slate-800">{user?.fullName}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
          <button
            onClick={logout}
            className="mt-3 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 md:hidden">
          <div className="flex items-center gap-2 font-extrabold text-slate-900">
            <Heart size={18} className="text-primary" fill="currentColor" /> MamaLink
          </div>
          <button onClick={logout} className="text-sm font-semibold text-rose-600">Log out</button>
        </header>
        <main className="p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
