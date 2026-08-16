import { LayoutDashboard, Users, CalendarCheck, FileText, ShieldAlert } from 'lucide-react';
import type { NavItem } from './dashboard-shell';

export const hospitalNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/hospital/dashboard', icon: LayoutDashboard },
  { label: 'Patients', href: '/hospital/patients', icon: Users },
  { label: 'Appointments', href: '/hospital/appointments', icon: CalendarCheck },
  { label: 'Medical Records', href: '/hospital/records', icon: FileText },
  { label: 'Emergency Requests', href: '/hospital/emergency', icon: ShieldAlert },
];
