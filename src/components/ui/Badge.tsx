import type { ReactNode } from 'react';

type BadgeVariant = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_MAP: Record<BadgeVariant, string> = {
  neutral:
    'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  brand: 'border-brand/25 bg-brand/10 text-brand',
  success:
    'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  warning:
    'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  danger:
    'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400',
};

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${VARIANT_MAP[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
