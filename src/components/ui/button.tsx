import * as React from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'outline' | 'dark' | 'danger';

const VARIANTS: Record<Variant, string> = {
  primary: 'ownora-blue-gradient text-white shadow-sm shadow-blue-600/20 hover:opacity-95',
  outline: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
  dark: 'bg-slate-900 text-white hover:bg-slate-800',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

export interface ButtonProps extends React.ComponentProps<'button'> {
  variant?: Variant;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-blue-500/30 disabled:opacity-60 disabled:cursor-not-allowed',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = 'Button';
