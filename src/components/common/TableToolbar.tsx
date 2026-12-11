'use client';

import type { ReactNode } from 'react';

interface TableToolbarProps {
  /** Search input. Always on the left, max 300px on desktop, full width on small screens. */
  search?: ReactNode;
  /** Filters / refresh / add buttons. Always on the right (below the search on small screens). */
  children?: ReactNode;
  className?: string;
}

/** Shared toolbar that sits between the page title and a table. */
export function TableToolbar({ search, children, className = '' }: TableToolbarProps) {
  return (
    <div
      className={`flex flex-col gap-3 md:flex-row md:items-center md:justify-between rounded-2xl bg-white border border-slate-200/85 shadow-xs p-3 sm:p-4 ${className}`}
    >
      {search ? <div className="w-full md:max-w-[300px]">{search}</div> : <div />}
      {children ? (
        <div className="flex flex-wrap items-center gap-2.5 md:justify-end [&>*]:max-md:flex-1 [&>*]:max-md:min-w-[8rem]">
          {children}
        </div>
      ) : null}
    </div>
  );
}
