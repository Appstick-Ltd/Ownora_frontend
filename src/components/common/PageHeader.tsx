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
      <div className="flex items-center gap-3 min-w-0">
        {Icon ? (
          <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-xl bg-white text-blue-600 ring-1 ring-blue-100 flex items-center justify-center shrink-0">
            <Icon className="h-6 w-6 sm:h-8 sm:w-8" />
          </div>
        ) : null}
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-black tracking-tight">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-sm text-black/80 mt-0.5">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2 sm:shrink-0 [&>*]:max-sm:flex-1">{actions}</div> : null}
    </div>
  );
}
