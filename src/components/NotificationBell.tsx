'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  BellOff,
  CheckCheck,
  ListChecks,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserRound,
  Wrench,
} from 'lucide-react';
import { ApiError, adminApi } from '../lib/api';
import { useToast } from './Toast';
import { TableImage } from './common';
import { queryKeys } from '../lib/queries';
import type { AdminNotificationItem, AdminNotificationsResult } from '../lib/types';

const TYPE_ICON: Record<string, typeof Bell> = {
  warranty: ShieldCheck,
  service: Wrench,
  purchase: ShoppingBag,
  account: UserRound,
};

function timeAgo(raw?: string): string {
  if (!raw) return '';
  const t = new Date(raw).getTime();
  if (Number.isNaN(t)) return '';
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return 'just now';
  const units: [number, string][] = [
    [31536000, 'year'],
    [2592000, 'month'],
    [86400, 'day'],
    [3600, 'hour'],
    [60, 'minute'],
  ];
  for (const [sec, label] of units) {
    const n = Math.floor(s / sec);
    if (n >= 1) return `${n} ${label}${n > 1 ? 's' : ''} ago`;
  }
  return '';
}

export function NotificationBell() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmIds, setConfirmIds] = useState<string[] | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const { data: unreadCount = 0 } = useQuery({
    queryKey: queryKeys.unreadCount,
    queryFn: () => adminApi.getAdminNotificationUnreadCount(),
    refetchInterval: 10 * 1000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const listParams = { page: 1, limit: 20, status: 'all', type: '' };
  const { data, isPending } = useQuery({
    queryKey: queryKeys.notifications(listParams),
    queryFn: () => adminApi.listAdminNotifications(listParams),
    enabled: open,
    staleTime: 0,
    refetchInterval: open ? 15 * 1000 : false,
  });
  const items = data?.items ?? [];

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] });

  const patchCache = (fn: (items: AdminNotificationItem[]) => AdminNotificationItem[]) => {
    queryClient.setQueriesData<AdminNotificationsResult>(
      { queryKey: ['admin', 'notifications', 'inbox'] },
      (old) => {
        if (!old) return old;
        const nextItems = fn(old.items);
        return {
          ...old,
          items: nextItems,
          unreadCount: nextItems.length === old.items.length
            ? nextItems.filter((i) => !i.isRead).length
            : old.unreadCount,
        };
      },
    );
  };

  const readMutation = useMutation({
    mutationFn: (id: string) => adminApi.markAdminNotificationRead(id),
    onMutate: (id) => {
      patchCache((items) => items.map((i) => (i.id === id ? { ...i, isRead: true } : i)));
      queryClient.setQueryData<number>(queryKeys.unreadCount, (n = 0) => Math.max(0, n - 1));
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : 'Failed to mark as read');
    },
    onSettled: refresh,
  });
  const readAllMutation = useMutation({
    mutationFn: () => adminApi.markAllAdminNotificationsRead(),
    onSuccess: refresh,
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : 'Action failed');
    },
  });
  const deleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => adminApi.deleteAdminNotification(id)));
      return ids;
    },
    onMutate: (ids: string[]) => {
      patchCache((items) => items.filter((i) => !ids.includes(i.id)));
    },
    onSuccess: (ids) => {
      toast.success(ids.length > 1 ? `${ids.length} notifications deleted` : 'Notification deleted');
      setConfirmIds(null);
      setSelected(new Set());
      setSelectMode(false);
      void refresh();
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete');
      void refresh();
    },
  });

  const allSelected = items.length > 0 && selected.size === items.length;
  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(items.map((i) => i.id)));
  const exitSelect = () => {
    setSelectMode(false);
    setSelected(new Set());
    setConfirmIds(null);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const markRead = (item: AdminNotificationItem) => {
    if (selectMode) {
      toggleOne(item.id);
      return;
    }
    if (!item.isRead) readMutation.mutate(item.id);
  };

  const openPage = (item: AdminNotificationItem) => {
    if (!item.isRead) readMutation.mutate(item.id);
    setOpen(false);
    router.push('/admin/notifications');
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        aria-expanded={open}
        title="Notifications"
        className={`relative rounded-xl border bg-white p-2 transition-colors cursor-pointer ${
          open
            ? 'border-blue-300 text-blue-600'
            : 'border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
        }`}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 ? (
          <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="fixed inset-x-3 top-[76px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 z-50 sm:w-[380px] rounded-2xl border border-slate-200 bg-white shadow-[0_20px_50px_-12px_rgba(15,23,42,0.25)] overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-950">Notifications</h3>
              {unreadCount > 0 ? (
                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                  {unreadCount}
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => (selectMode ? exitSelect() : setSelectMode(true))}
              title={selectMode ? 'Cancel selection' : 'Select notifications'}
              aria-pressed={selectMode}
              className={`rounded-lg p-1.5 cursor-pointer transition-colors ${
                selectMode ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <ListChecks className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => readAllMutation.mutate()}
              disabled={unreadCount === 0 || readAllMutation.isPending}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:text-slate-300 disabled:cursor-not-allowed cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all as read
            </button>
            </div>
          </div>

          {selectMode ? (
            <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-slate-100 bg-slate-50">
              {confirmIds ? (
                <>
                  <p className="text-xs font-semibold text-slate-700">
                    Delete {confirmIds.length} notification{confirmIds.length > 1 ? 's' : ''}?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmIds(null)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => deleteMutation.mutate(confirmIds)}
                      className="rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                    >
                      {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      className="h-4 w-4 accent-blue-600 cursor-pointer"
                    />
                    {selected.size > 0 ? `${selected.size} selected` : 'Select all'}
                  </label>
                  {selected.size > 0 ? (
                    <button
                      type="button"
                      onClick={() => setConfirmIds(Array.from(selected))}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  ) : null}
                </>
              )}
            </div>
          ) : null}

          <div className="max-h-[min(420px,calc(100vh-220px))] overflow-y-auto p-2.5 space-y-2 bg-slate-50/60">
            {isPending ? (
              <p className="py-10 text-center text-sm text-slate-500">Loading...</p>
            ) : items.length === 0 ? (
              <div className="py-10 flex flex-col items-center gap-2 text-slate-400">
                <BellOff className="h-6 w-6" />
                <p className="text-sm">You&apos;re all caught up</p>
              </div>
            ) : (
              items.map((item) => {
                const Icon = TYPE_ICON[item.type] ?? Bell;
                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => markRead(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        markRead(item);
                      }
                    }}
                    className={`flex gap-3 rounded-xl border p-3 transition-colors cursor-pointer ${
                      item.isRead
                        ? 'bg-white border-slate-200 hover:bg-slate-50'
                        : 'bg-blue-50/70 border-blue-200 hover:bg-blue-50'
                    }`}
                  >
                    {selectMode ? (
                      <input
                        type="checkbox"
                        checked={selected.has(item.id)}
                        onChange={() => toggleOne(item.id)}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Select ${item.title}`}
                        className="mt-2.5 h-4 w-4 shrink-0 accent-blue-600 cursor-pointer"
                      />
                    ) : null}
                    {item.actorName || item.actorImage ? (
                      <TableImage
                        src={item.actorImage}
                        alt={item.actorName ?? 'User'}
                        sizeClass="h-9 w-9"
                        rounded="full"
                        preview={false}
                        fallback={(item.actorName ?? '?').charAt(0).toUpperCase()}
                      />
                    ) : (
                      <span
                        className={`h-9 w-9 shrink-0 rounded-full flex items-center justify-center ${
                          item.isRead ? 'bg-slate-100 text-slate-500' : 'bg-white text-blue-600 shadow-xs'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openPage(item);
                          }}
                          className={`text-left text-sm font-bold hover:underline underline-offset-2 cursor-pointer ${
                            item.isRead ? 'text-slate-800' : 'text-blue-700'
                          }`}
                        >
                          {item.title}
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {!item.isRead ? (
                            <span className="h-2 w-2 rounded-full bg-blue-600" />
                          ) : null}
                          {!selectMode ? (
                            <button
                              type="button"
                              title="Delete notification"
                              disabled={deleteMutation.isPending}
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteMutation.mutate([item.id]);
                              }}
                              className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {item.message}
                      </p>
                      <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                        <span className="capitalize">{item.type}</span>
                        {item.createdAt ? ` · ${timeAgo(item.createdAt)}` : ''}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <Link
            href="/admin/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-slate-100 px-4 py-2.5 text-center text-xs font-bold text-blue-600 hover:bg-slate-50"
          >
            View all notifications
          </Link>
        </div>
      ) : null}
    </div>
  );
}
