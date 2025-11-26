'use client';

import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, leftIcon, rightIcon, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-pearl mb-1.5"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-silver">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full bg-charcoal border rounded-lg px-4 py-2.5',
              'text-ivory placeholder:text-steel',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-electric/50 focus:border-electric',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error ? 'border-crimson focus:ring-crimson/50' : 'border-slate hover:border-silver',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-silver">
              {rightIcon}
            </div>
          )}
        </div>
        {(error || helperText) && (
          <p className={cn('text-xs mt-1.5', error ? 'text-crimson' : 'text-silver')}>
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

// Textarea component
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  charCount?: number;
  maxChars?: number;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, charCount, maxChars = 280, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    const isOverLimit = charCount !== undefined && charCount > maxChars;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-pearl mb-1.5"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            'w-full bg-charcoal border rounded-lg px-4 py-3',
            'text-ivory placeholder:text-steel',
            'transition-all duration-200 resize-none',
            'focus:outline-none focus:ring-2 focus:ring-electric/50 focus:border-electric',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error || isOverLimit
              ? 'border-crimson focus:ring-crimson/50'
              : 'border-slate hover:border-silver',
            className
          )}
          {...props}
        />
        <div className="flex justify-between items-center mt-1.5">
          {(error || helperText) && (
            <p className={cn('text-xs', error ? 'text-crimson' : 'text-silver')}>
              {error || helperText}
            </p>
          )}
          {charCount !== undefined && (
            <p
              className={cn(
                'text-xs ml-auto font-mono',
                isOverLimit ? 'text-crimson' : charCount > maxChars * 0.9 ? 'text-amber' : 'text-silver'
              )}
            >
              {charCount}/{maxChars}
            </p>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export { Input, Textarea };
export type { InputProps, TextareaProps };
