import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  accent?: 'blue' | 'emerald' | 'amber' | 'purple' | 'cyan';
  badge?: string;
}

const ACCENT_MAP: Record<
  NonNullable<StatCardProps['accent']>,
  { icon: string; badge: string }
> = {
  blue: {
    icon: 'bg-blue-50 text-blue-600 ring-1 ring-blue-100',
    badge: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200/70',
  },
  emerald: {
    icon: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70',
  },
  purple: {
    icon: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100',
    badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70',
  },
  cyan: {
    icon: 'bg-cyan-50 text-cyan-600 ring-1 ring-cyan-100',
    badge: 'bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200/70',
  },
};

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  accent = 'blue',
  badge,
}: StatCardProps) {
  const styles = ACCENT_MAP[accent];

  return (
    <div className="group rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300/90 transition-all duration-200">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-bold text-slate-500 truncate">{title}</p>
        <div
          className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${styles.icon}`}
        >
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>

      <p className="mt-3 text-[28px] sm:text-[30px] font-black text-slate-950 tracking-tight tabular-nums leading-tight truncate">
        {value}
      </p>

      <div className="mt-2.5 flex items-center justify-between gap-2 min-h-[20px]">
        {hint ? (
          <p className="text-xs font-medium text-slate-500 truncate">{hint}</p>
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
    </div>
  );
}
