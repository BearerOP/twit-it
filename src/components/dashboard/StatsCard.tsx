'use client';

import { motion } from 'motion/react';
import { type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease';
  };
  icon: LucideIcon;
  color: 'electric' | 'neon' | 'violet' | 'amber' | 'crimson';
  delay?: number;
}

const colorClasses = {
  electric: {
    bg: 'bg-electric/10',
    border: 'border-electric/30',
    icon: 'text-electric',
    glow: 'shadow-electric/20',
  },
  neon: {
    bg: 'bg-neon/10',
    border: 'border-neon/30',
    icon: 'text-neon',
    glow: 'shadow-neon/20',
  },
  violet: {
    bg: 'bg-violet/10',
    border: 'border-violet/30',
    icon: 'text-violet',
    glow: 'shadow-violet/20',
  },
  amber: {
    bg: 'bg-amber/10',
    border: 'border-amber/30',
    icon: 'text-amber',
    glow: 'shadow-amber/20',
  },
  crimson: {
    bg: 'bg-crimson/10',
    border: 'border-crimson/30',
    icon: 'text-crimson',
    glow: 'shadow-crimson/20',
  },
};

export function StatsCard({ title, value, change, icon: Icon, color, delay = 0 }: StatsCardProps) {
  const colors = colorClasses[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'relative p-5 rounded-xl bg-charcoal border overflow-hidden',
        colors.border,
        'hover:shadow-lg transition-shadow duration-300',
        colors.glow
      )}
    >
      {/* Background gradient */}
      <div className={cn('absolute inset-0 opacity-30', colors.bg)} />
      
      {/* Content */}
      <div className="relative">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-silver font-medium">{title}</p>
            <p className="text-3xl font-display font-bold text-ivory mt-1">
              {typeof value === 'number' ? value.toLocaleString() : value}
            </p>
          </div>
          
          <div className={cn('p-2.5 rounded-lg', colors.bg)}>
            <Icon className={cn('w-5 h-5', colors.icon)} />
          </div>
        </div>

        {change && (
          <div className="flex items-center gap-1.5 mt-3">
            <span
              className={cn(
                'text-sm font-medium',
                change.type === 'increase' ? 'text-neon' : 'text-crimson'
              )}
            >
              {change.type === 'increase' ? '↑' : '↓'} {Math.abs(change.value)}%
            </span>
            <span className="text-xs text-steel">vs last week</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
