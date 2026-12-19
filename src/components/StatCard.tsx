import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  accent?: 'blue' | 'emerald' | 'amber' | 'purple' | 'cyan';
  badge?: string;
  /** When set, the whole card links to this admin page. */
  href?: string;
}

const ACCENT_MAP: Record<
  NonNullable<StatCardProps['accent']>,
  { topBar: string; icon: string; badge: string; borderHover: string }
> = {
  blue: {
    topBar: 'from-blue-600 via-sky-500 to-cyan-400',
    icon: 'bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-sm shadow-blue-600/25',
    badge: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200/80',
    borderHover: 'hover:border-blue-300 hover:shadow-[0_14px_30px_-14px_rgba(37,99,235,0.22)]',
  },
  emerald: {
    topBar: 'from-emerald-500 via-teal-500 to-cyan-400',
    icon: 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-sm shadow-emerald-600/25',
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
    borderHover: 'hover:border-emerald-300 hover:shadow-[0_14px_30px_-14px_rgba(16,185,129,0.22)]',
  },
  amber: {
    topBar: 'from-amber-500 via-orange-400 to-rose-400',
    icon: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/25',
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80',
    borderHover: 'hover:border-amber-300 hover:shadow-[0_14px_30px_-14px_rgba(245,158,11,0.22)]',
  },
  purple: {
    topBar: 'from-indigo-600 via-violet-500 to-sky-400',
    icon: 'bg-gradient-to-br from-indigo-600 to-violet-500 text-white shadow-sm shadow-indigo-600/25',
    badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80',
    borderHover: 'hover:border-indigo-300 hover:shadow-[0_14px_30px_-14px_rgba(99,102,241,0.22)]',
  },
  cyan: {
    topBar: 'from-cyan-500 via-sky-500 to-blue-600',
    icon: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-sm shadow-cyan-500/25',
    badge: 'bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200/80',
    borderHover: 'hover:border-cyan-300 hover:shadow-[0_14px_30px_-14px_rgba(6,182,212,0.22)]',
  },
};

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  accent = 'blue',
  badge,
  href,
}: StatCardProps) {
  const styles = ACCENT_MAP[accent];

  const card = (
    <div
      className={`group relative${href ? ' cursor-pointer' : ''} overflow-hidden rounded-lg bg-white border border-slate-200/90 p-3.5 sm:p-4 shadow-2xs sm:hover:-translate-y-0.5 transition-all duration-300 ${styles.borderHover}`}
    >
      <div
        aria-hidden="true"
        className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${styles.topBar}`}
      />

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs sm:text-[13px] font-bold text-slate-500 truncate">{title}</p>
        <div
          className={`h-8 w-8 sm:h-9 sm:w-9 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 ${styles.icon}`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-black text-slate-950 tracking-tight tabular-nums leading-tight truncate">
        {value}
      </p>

      {hint || badge ? (
        <div className="mt-1.5 flex items-center justify-between gap-2">
          {hint ? (
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">{hint}</p>
          ) : (
            <span />
          )}
          {badge ? (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${styles.badge}`}
            >
              {badge}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  return href ? (
    <Link href={href} className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40">
      {card}
    </Link>
  ) : (
    card
  );
}
