'use client';

import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'electric' | 'neon' | 'amber' | 'crimson' | 'violet';
  size?: 'sm' | 'md';
  pulse?: boolean;
}

function Badge({
  className,
  variant = 'default',
  size = 'sm',
  pulse = false,
  children,
  ...props
}: BadgeProps) {
  const baseStyles = 'inline-flex items-center font-medium rounded-full';

  const variants = {
    default: 'bg-steel/50 text-silver border border-steel',
    electric: 'bg-electric/15 text-electric border border-electric/30',
    neon: 'bg-neon/15 text-neon border border-neon/30',
    amber: 'bg-amber/15 text-amber border border-amber/30',
    crimson: 'bg-crimson/15 text-crimson border border-crimson/30',
    violet: 'bg-violet/15 text-violet border border-violet/30',
  };

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
  };

  return (
    <span
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        pulse && 'animate-pulse',
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

// Status Badge - specifically for tweet status
interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status: 'draft' | 'approved' | 'scheduled' | 'posted' | 'failed';
}

function StatusBadge({ status, className, ...props }: StatusBadgeProps) {
  const statusConfig = {
    draft: { variant: 'default' as const, label: 'Draft' },
    approved: { variant: 'neon' as const, label: 'Approved' },
    scheduled: { variant: 'electric' as const, label: 'Scheduled' },
    posted: { variant: 'violet' as const, label: 'Posted' },
    failed: { variant: 'crimson' as const, label: 'Failed' },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={className} {...props}>
      {config.label}
    </Badge>
  );
}

// Category Badge
interface CategoryBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  category: string;
}

function CategoryBadge({ category, className, ...props }: CategoryBadgeProps) {
  const categoryConfig: Record<string, { variant: BadgeProps['variant']; label: string }> = {
    'ai-ml': { variant: 'violet', label: 'AI/ML' },
    'web-dev': { variant: 'electric', label: 'Web Dev' },
    mobile: { variant: 'neon', label: 'Mobile' },
    blockchain: { variant: 'amber', label: 'Blockchain' },
    devops: { variant: 'crimson', label: 'DevOps' },
    security: { variant: 'crimson', label: 'Security' },
    startup: { variant: 'neon', label: 'Startup' },
    general: { variant: 'default', label: 'General' },
  };

  const config = categoryConfig[category] || { variant: 'default', label: category };

  return (
    <Badge variant={config.variant} className={className} {...props}>
      {config.label}
    </Badge>
  );
}

export { Badge, StatusBadge, CategoryBadge };
export type { BadgeProps };
