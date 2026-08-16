import { LayoutDashboard, HeartPulse, CalendarCheck, FileText, MessageCircle, ShieldAlert } from 'lucide-react';
import type { NavItem } from './dashboard-shell';

export const motherNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/mother/dashboard', icon: LayoutDashboard },
  { label: 'My Pregnancy', href: '/mother/pregnancy', icon: HeartPulse },
  { label: 'Appointments', href: '/mother/appointments', icon: CalendarCheck },
  { label: 'Medical Records', href: '/mother/records', icon: FileText },
  { label: 'Messages', href: '/mother/messages', icon: MessageCircle },
  { label: 'Emergency SOS', href: '/mother/emergency', icon: ShieldAlert },
];
