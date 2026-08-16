import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { statusColor } from '@/lib/utils';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status?: string;
}

export function Badge({ className, status, children, ...props }: BadgeProps) {
  return (
    <span className={cn('badge', status ? statusColor(status) : 'bg-slate-100 text-slate-600', className)} {...props}>
      {children}
    </span>
  );
}
