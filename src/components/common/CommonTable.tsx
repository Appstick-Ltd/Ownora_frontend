'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

export interface CommonTableColumn<T> {
  key: string;
  header: ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
  headerClassName?: string;
  render: (row: T, index: number) => ReactNode;
}

export interface CommonTablePagination {
  page: number;
  totalPages: number;
  total: number;
  limit?: number;
  onPageChange: (nextPage: number) => void;
  onLimitChange?: (nextLimit: number) => void;
  pageSizeOptions?: number[];
}

interface CommonTableProps<T> {
  columns: CommonTableColumn<T>[];
  data: T[];
  rowKey: (row: T, index: number) => string;
  loading?: boolean;
  error?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  onRowClick?: (row: T) => void;
  pagination?: CommonTablePagination;
  toolbar?: ReactNode;
  /** Show an auto-numbered "#" column (continues across pages). Default true. */
  showSerial?: boolean;
}

function buildPageNumbers(current: number, totalPages: number): (number | '...')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | '...')[] = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(totalPages - 1, current + 1);

  if (left > 2) pages.push('...');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < totalPages - 1) pages.push('...');
  pages.push(totalPages);
  return pages;
}

/**
 * Left-to-right progress bar tied to the real load time: it starts at 0% when
 * loading begins, eases toward ~90% while the request is in flight, and
 * completes to 100% the moment the data arrives, then fades out.
 */
function TableProgress({ loading }: { loading: boolean }) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (loading) {
      setVisible(true);
      setProgress(0);
      const timer = window.setInterval(() => {
        setProgress((p) => p + (90 - p) * 0.08);
      }, 100);
      return () => window.clearInterval(timer);
    }
    setProgress(100);
    const hide = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 350);
    return () => window.clearTimeout(hide);
  }, [loading]);

  if (!visible) return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className="h-[3px] w-full bg-blue-100/70 overflow-hidden"
    >
      <div
        className="h-full bg-gradient-to-r from-[#0162FD] via-[#0ea5e9] to-[#10b981]"
        style={{
          width: `${progress}%`,
          transition:
            progress === 100 ? 'width 250ms ease-out' : 'width 120ms linear',
        }}
      />
    </div>
  );
}

/** Empty cells show a dash instead of rendering blank. */
function renderCell(value: ReactNode): ReactNode {
  const isEmpty =
    value === null ||
    value === undefined ||
    value === false ||
    (typeof value === 'string' && value.trim() === '');
  return isEmpty ? <span className="text-slate-400">-</span> : value;
}

export function CommonTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  error = null,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your filters or creating a new entry.',
  emptyAction,
  onRowClick,
  pagination,
  toolbar,
  showSerial = true,
}: CommonTableProps<T>) {
  const alignClass = (align?: 'left' | 'center' | 'right') => {
    if (align === 'right') return 'text-right';
    if (align === 'center') return 'text-center';
    return 'text-left';
  };

  const page = pagination?.page ?? 1;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const total = pagination?.total ?? data.length;
  const limit = pagination?.limit ?? (data.length || 10);
  const startEntry = total === 0 ? 0 : (page - 1) * limit + 1;
  const endEntry = Math.min(total, (page - 1) * limit + data.length);
  const pageNumbers = pagination ? buildPageNumbers(page, totalPages) : [];

  return (
    <div className="rounded-2xl bg-white border border-slate-200/85 shadow-xs overflow-hidden">
      {toolbar ? (
        <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/40">
          {toolbar}
        </div>
      ) : null}

      <TableProgress loading={loading} />

      {error ? (
        <div className="px-6 py-12 text-center text-sm font-medium text-red-600">
          {error}
        </div>
      ) : loading && data.length === 0 ? (
        <div className="p-5 space-y-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-11 rounded-xl bg-slate-100/80 animate-pulse"
            />
          ))}
        </div>
      ) : data.length === 0 ? (
        <div className="px-6 py-14 text-center flex flex-col items-center justify-center gap-2.5">
          <div className="h-11 w-11 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
            <Inbox className="h-5 w-5" />
          </div>
          <p className="text-sm font-bold text-slate-900">{emptyTitle}</p>
          <p className="text-xs text-slate-500 max-w-sm">{emptyDescription}</p>
          {emptyAction ? <div className="pt-2">{emptyAction}</div> : null}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-white text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {showSerial ? (
                  <th className="py-3.5 pl-5 pr-2 w-14 whitespace-nowrap text-left">#</th>
                ) : null}
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`py-3.5 px-4 last:pr-5 ${showSerial ? '' : 'first:pl-5'} whitespace-nowrap ${alignClass(
                      col.align,
                    )} ${col.headerClassName ?? ''}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {data.map((row, rowIndex) => (
                <tr
                  key={rowKey(row, rowIndex)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors ${
                    onRowClick
                      ? 'hover:bg-blue-50/40 cursor-pointer'
                      : 'hover:bg-slate-50/70'
                  }`}
                >
                  {showSerial ? (
                    <td className="py-3.5 pl-5 pr-2 w-14 text-left text-xs font-semibold tabular-nums text-slate-500">
                      {(page - 1) * limit + rowIndex + 1}
                    </td>
                  ) : null}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`py-3.5 px-4 last:pr-5 ${showSerial ? '' : 'first:pl-5'} ${alignClass(
                        col.align,
                      )} ${col.className ?? ''}`}
                    >
                      {renderCell(col.render(row, rowIndex))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && total > 0 ? (
        <div className="px-5 py-3.5 border-t border-gray-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Showing <strong className="text-slate-900">{startEntry}</strong>–
              <strong className="text-slate-900">{endEntry}</strong> of{' '}
              <strong className="text-slate-900">{total}</strong> entries
            </span>

            {pagination.onLimitChange ? (
              <label className="inline-flex items-center gap-1.5 text-slate-500">
                <span>Rows:</span>
                <select
                  value={limit}
                  onChange={(e) =>
                    pagination.onLimitChange?.(Number(e.target.value))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 focus:border-[#0162FD] focus:outline-none cursor-pointer"
                >
                  {(pagination.pageSizeOptions ?? [10, 15, 25, 50]).map(
                    (size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ),
                  )}
                </select>
              </label>
            ) : null}
          </div>

          <div className="flex items-center gap-1 self-start sm:self-auto">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => pagination.onPageChange(Math.max(1, page - 1))}
              aria-label="Previous page"
              className="h-8 w-8 rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {pageNumbers.map((item, idx) =>
              item === '...' ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1.5 text-slate-400 select-none"
                >
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  disabled={loading}
                  onClick={() => pagination.onPageChange(item)}
                  className={`h-8 min-w-8 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    item === page
                      ? 'bg-[#0162FD] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item}
                </button>
              ),
            )}

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() =>
                pagination.onPageChange(Math.min(totalPages, page + 1))
              }
              aria-label="Next page"
              className="h-8 w-8 rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
