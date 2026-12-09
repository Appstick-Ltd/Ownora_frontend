import type { ComponentType, ReactNode } from 'react';

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Optional lucide icon rendered in a blue tile before the title. */
  icon?: ComponentType<{ className?: string }>;
  /** Optional right-side content (buttons, filters...). */
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  actions,
  className = '',
}: PageHeaderProps) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
    >
      <div className="flex items-center gap-3">
        {Icon ? (
          <div className="h-14 w-14 rounded-xl bg-white text-blue-600 ring-1 ring-blue-100 flex items-center justify-center shrink-0">
            <Icon className="h-8 w-8" />
          </div>
        ) : null}
        <div>
          <h1 className="text-2xl font-bold text-black tracking-tight">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-sm text-black/80 mt-0.5">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}
