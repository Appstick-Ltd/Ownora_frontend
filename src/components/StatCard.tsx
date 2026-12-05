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
  { icon: string; bar: string; badge: string }
> = {
  blue: {
    icon: 'bg-blue-50 text-blue-600 ring-1 ring-blue-100',
    bar: 'from-blue-500 to-cyan-400',
    badge: 'bg-blue-50 text-blue-700',
  },
  emerald: {
    icon: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
    bar: 'from-emerald-500 to-teal-400',
    badge: 'bg-emerald-50 text-emerald-700',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
    bar: 'from-amber-500 to-orange-400',
    badge: 'bg-amber-50 text-amber-700',
  },
  purple: {
    icon: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100',
    bar: 'from-indigo-500 to-violet-400',
    badge: 'bg-indigo-50 text-indigo-700',
  },
  cyan: {
    icon: 'bg-cyan-50 text-cyan-600 ring-1 ring-cyan-100',
    bar: 'from-cyan-500 to-sky-400',
    badge: 'bg-cyan-50 text-cyan-700',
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
    <div className="group relative overflow-hidden rounded-2xl bg-white border border-slate-200/85 p-5 shadow-xs hover:shadow-md hover:border-slate-300/90 transition-all duration-200">
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${styles.bar} opacity-75 group-hover:opacity-100 transition-opacity`}
      />
      <div className="flex items-start justify-between gap-3 pt-1">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {title}
            </p>
            {badge ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${styles.badge}`}
              >
                {badge}
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-950 tracking-tight tabular-nums truncate">
            {value}
          </p>
          {hint ? (
            <p className="mt-1.5 text-xs text-slate-500 truncate">{hint}</p>
          ) : null}
        </div>
        <div
          className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${styles.icon}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
