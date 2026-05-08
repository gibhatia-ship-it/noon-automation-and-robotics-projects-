'use client';

import { ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'kpi';
  size?: 'sm' | 'md';
}

export default function Button({ variant = 'primary', size = 'sm', className, children, ...rest }: Props) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-noon-yellow active:scale-95',
        size === 'sm' && 'px-3.5 py-2 text-xs',
        size === 'md' && 'px-5 py-2.5 text-sm',
        variant === 'primary' && 'bg-ink-primary text-white hover:bg-opacity-80',
        variant === 'secondary' && 'bg-noon-yellow text-ink-primary hover:bg-noon-yellow-dark',
        variant === 'kpi' && 'bg-status-live text-white hover:bg-green-700',
        variant === 'ghost' && 'bg-surface-tertiary text-ink-secondary hover:bg-surface-secondary',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
