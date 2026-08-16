import { LayoutDashboard, Users, Building2, FileBarChart } from 'lucide-react';
import type { NavItem } from './dashboard-shell';

export const adminNavItems: NavItem[] = [
  { label: 'Analytics Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Hospitals', href: '/admin/hospitals', icon: Building2 },
  { label: 'Reports', href: '/admin/reports', icon: FileBarChart },
];
