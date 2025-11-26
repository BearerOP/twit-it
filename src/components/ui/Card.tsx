'use client';

import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { motion, type HTMLMotionProps } from 'motion/react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'glass' | 'outlined';
  hover?: boolean;
  glow?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', hover = false, glow = false, children, ...props }, ref) => {
    const baseStyles = 'rounded-xl overflow-hidden';

    const variants = {
      default: 'bg-charcoal border border-slate/50',
      elevated: 'bg-charcoal shadow-elevated',
      glass: 'glass',
      outlined: 'bg-transparent border border-steel',
    };

    const hoverStyles = hover
      ? 'transition-all duration-300 hover:border-electric/50 hover:shadow-lg hover:shadow-electric/10 cursor-pointer'
      : '';

    const glowStyles = glow ? 'shadow-glow-sm' : '';

    return (
      <div
        ref={ref}
        className={cn(baseStyles, variants[variant], hoverStyles, glowStyles, className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// Animated Card variant
const MotionCard = forwardRef<HTMLDivElement, CardProps & HTMLMotionProps<'div'>>(
  (
    { className, variant = 'default', hover = false, glow = false, children, ...props },
    ref
  ) => {
    const baseStyles = 'rounded-xl overflow-hidden';

    const variants = {
      default: 'bg-charcoal border border-slate/50',
      elevated: 'bg-charcoal shadow-elevated',
      glass: 'glass',
      outlined: 'bg-transparent border border-steel',
    };

    const glowStyles = glow ? 'shadow-glow-sm' : '';

    return (
      <motion.div
        ref={ref}
        whileHover={hover ? { scale: 1.01, borderColor: 'rgba(0, 212, 255, 0.5)' } : undefined}
        transition={{ duration: 0.2 }}
        className={cn(baseStyles, variants[variant], glowStyles, className)}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

MotionCard.displayName = 'MotionCard';

// Card subcomponents
const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('px-5 py-4 border-b border-slate/50', className)}
      {...props}
    />
  )
);
CardHeader.displayName = 'CardHeader';

const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('px-5 py-4', className)} {...props} />
  )
);
CardContent.displayName = 'CardContent';

const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('px-5 py-4 border-t border-slate/50', className)}
      {...props}
    />
  )
);
CardFooter.displayName = 'CardFooter';

const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn('text-lg font-semibold text-ivory font-display', className)}
      {...props}
    />
  )
);
CardTitle.displayName = 'CardTitle';

const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn('text-sm text-silver mt-1', className)} {...props} />
  )
);
CardDescription.displayName = 'CardDescription';

export { Card, MotionCard, CardHeader, CardContent, CardFooter, CardTitle, CardDescription };
