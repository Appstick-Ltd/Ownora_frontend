'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BellRing,
  CheckCheck,
  History,
  Inbox,
  RefreshCw,
  Send,
  Trash2,
} from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import {
  CommonFormField,
  CommonInput,
  CommonModal,
  CommonSelect,
  CommonTextarea,
  TableToolbar,
} from '../../components/common';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
import type {
  AdminNotificationItem,
  AdminSendNotificationPayload,
} from '../../lib/types';

export function NotificationsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<'inbox' | 'broadcast' | 'history'>('inbox');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');

  // Broadcast form
  const [broadcastErrors, setBroadcastErrors] = useState<{
    title?: string;
    message?: string;
    userIds?: string;
  }>({});
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<'warranty' | 'service' | 'purchase' | 'account'>('account');
  const [audience, setAudience] = useState<'all' | 'plan' | 'selected'>('all');
  const [planSlug, setPlanSlug] = useState('');
  const [userIdsText, setUserIdsText] = useState('');
  const [forceDeliver, setForceDeliver] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminNotificationItem | null>(null);

  const inboxQuery = useQuery({
    queryKey: queryKeys.notifications({
      page,
      limit: 15,
      status: statusFilter,
      type: typeFilter,
    }),
    queryFn: () =>
      adminApi.listAdminNotifications({
        page,
        limit: 15,
        status: statusFilter,
        type: typeFilter,
      }),
    enabled: tab === 'inbox',
  });

  const historyQuery = useQuery({
    queryKey: queryKeys.notificationHistory({
      page,
      limit: 15,
      search,
      type: typeFilter,
    }),
    queryFn: () =>
      adminApi.listAdminNotificationHistory({
        page,
        limit: 15,
        search,
        type: typeFilter,
      }),
    enabled: tab === 'history',
  });

  const plansQuery = useQuery({
    queryKey: queryKeys.plans({ limit: 50, isActive: 'true' }),
    queryFn: () => adminApi.listSubscriptionPlans({ limit: 50, isActive: 'true' }),
  });

  const plans = plansQuery.data?.items ?? [];

  useEffect(() => {
    if (plans.length > 0 && !planSlug) {
      setPlanSlug(plans[0].slug);
    }
  }, [plans, planSlug]);

  const activeQuery = tab === 'inbox' ? inboxQuery : historyQuery;

  useEffect(() => {
    if (tab !== 'broadcast' && activeQuery.error) {
      toast.error(
        activeQuery.error instanceof ApiError
          ? activeQuery.error.message
          : 'Failed to load notifications.',
      );
    }
  }, [activeQuery.error, tab, toast]);

  const markReadMutation = useMutation({
    mutationFn: (item: AdminNotificationItem) =>
      adminApi.markAdminNotificationRead(item.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : 'Failed to mark read');
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => adminApi.markAllAdminNotificationsRead(),
    onSuccess: async (msg) => {
      toast.success(msg);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : 'Action failed');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteAdminNotification(id),
    onSuccess: async (msg) => {
      toast.success(msg);
      setDeleteTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : 'Delete failed');
    },
  });

  const sendMutation = useMutation({
    mutationFn: (payload: AdminSendNotificationPayload) =>
      adminApi.sendAdminNotification(payload),
    onSuccess: async (msg) => {
      toast.success(msg);
      setTitle('');
      setMessage('');
      setUserIdsText('');
      setTab('history');
      setPage(1);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] });
    },
    onError: (err) => {
      const f = err instanceof ApiError ? err.fieldErrors : {};
      const mapped = {
        title: f.title,
        message: f.message ?? f.body,
        userIds: f.userIds,
      };
      setBroadcastErrors(mapped);
      if (!Object.values(mapped).some(Boolean)) {
        toast.error(
          err instanceof ApiError ? err.message : 'Failed to send notification.',
        );
      }
    },
  });

  const items = activeQuery.data?.items ?? [];
  const unreadCount = inboxQuery.data?.unreadCount ?? 0;
  const totalPages = activeQuery.data?.totalPages ?? 1;
  const loading = activeQuery.isPending || activeQuery.isFetching;
  const sending = sendMutation.isPending;

  const loadData = () => {
    void activeQuery.refetch();
  };

  const handleMarkRead = (item: AdminNotificationItem) => {
    markReadMutation.mutate(item);
  };

  const handleMarkAllRead = () => {
    markAllMutation.mutate();
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id);
  };

  const handleSendBroadcast = (e: FormEvent) => {
    e.preventDefault();
    const parsedIds = userIdsText
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    // Sent to the API as-is; its validation errors show under the fields.
    setBroadcastErrors({});

    sendMutation.mutate({
      title: title.trim(),
      message: message.trim(),
      type,
      ...(audience === 'plan' && planSlug ? { planSlug } : {}),
      ...(audience === 'selected' ? { userIds: parsedIds } : {}),
      forceDeliver,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Notifications &amp; Push Broadcasts
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor admin alerts and broadcast live FCM push notifications to users.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {tab === 'inbox' && unreadCount > 0 ? (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
              Mark All Read ({unreadCount})
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => {
              setTab('broadcast');
            }}
            className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2 text-xs font-semibold text-white shadow-sm cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            New Broadcast
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex items-center rounded-2xl bg-white border border-slate-200 p-1 shadow-xs">
        {[
          { key: 'inbox', label: 'Admin Inbox', icon: Inbox, badge: unreadCount },
          { key: 'broadcast', label: 'Send Push Broadcast', icon: BellRing },
          { key: 'history', label: 'Broadcast History', icon: History },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setTab(item.key as typeof tab);
              setPage(1);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
              tab === item.key
                ? 'bg-slate-950 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <item.icon className="h-3.5 w-3.5" />
            <span>{item.label}</span>
            {item.badge && item.badge > 0 ? (
              <span className="rounded-full bg-red-500 px-1.5 py-0.2 text-[10px] text-white">
                {item.badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {tab === 'broadcast' ? (
        <form
          onSubmit={handleSendBroadcast}
          noValidate
          className="ownora-card p-6 max-w-2xl space-y-5"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Send className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Compose Push &amp; In-App Notification
              </h2>
              <p className="text-xs text-slate-500">
                Delivered as a push alert and added to the user notification inbox.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <CommonFormField
              label="Notification Title"
              required
              error={broadcastErrors.title}
            >
              <CommonInput
                type="text"
                invalid={Boolean(broadcastErrors.title)}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setBroadcastErrors((p) => ({ ...p, title: undefined }));
                }}
                placeholder="e.g. New Warranty Vault Update"
              />
            </CommonFormField>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as typeof type)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 bg-white"
              >
                <option value="account">Account / General</option>
                <option value="warranty">Warranty</option>
                <option value="service">Service / Maintenance</option>
                <option value="purchase">Purchase</option>
              </select>
            </div>
          </div>

          <CommonFormField
            label="Message Body"
            required
            error={broadcastErrors.message}
          >
            <CommonTextarea
              rows={4}
              invalid={Boolean(broadcastErrors.message)}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setBroadcastErrors((p) => ({ ...p, message: undefined }));
              }}
              placeholder="Write a clear message for users' push banner and inbox..."
            />
          </CommonFormField>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Target Audience
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { value: 'all', label: 'All Active Users' },
                { value: 'plan', label: 'By Plan Slug' },
                { value: 'selected', label: 'Specific User IDs' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAudience(opt.value as typeof audience)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                    audience === opt.value
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {audience === 'plan' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Subscription Plan
              </label>
              <select
                value={planSlug}
                onChange={(e) => setPlanSlug(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.name} ({p.slug})
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {audience === 'selected' ? (
            <CommonFormField
              label="User IDs (comma separated)"
              error={broadcastErrors.userIds}
            >
              <CommonInput
                type="text"
                invalid={Boolean(broadcastErrors.userIds)}
                value={userIdsText}
                onChange={(e) => {
                  setUserIdsText(e.target.value);
                  setBroadcastErrors((p) => ({ ...p, userIds: undefined }));
                }}
                placeholder="674c..., 674d..."
              />
            </CommonFormField>
          ) : null}

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={forceDeliver}
              onChange={(e) => setForceDeliver(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Force deliver even if user disabled general notification alerts
          </label>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-6 py-2.5 text-sm font-semibold text-white shadow-sm cursor-pointer disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {sending ? 'Sending...' : 'Send Notification'}
            </button>
          </div>
        </form>
      ) : (
        <>
          <TableToolbar
            search={
              tab === 'history' ? (
                <CommonInput
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search sent title or message..."
                />
              ) : undefined
            }
          >
            {tab !== 'history' ? (
              <div className="w-full sm:w-40">
                <CommonSelect
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All Alerts</option>
                  <option value="unread">Unread Only</option>
                </CommonSelect>
              </div>
            ) : null}

            <div className="w-full sm:w-40">
              <CommonSelect
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Types</option>
                <option value="account">Account</option>
                <option value="warranty">Warranty</option>
                <option value="service">Service</option>
                <option value="purchase">Purchase</option>
              </CommonSelect>
            </div>

            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </TableToolbar>

          <div className="ownora-card overflow-hidden">
            {loading && items.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Loading notifications...
              </div>
            ) : items.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No notifications found.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors ${
                      tab === 'inbox' && !item.isRead
                        ? 'bg-blue-50/40'
                        : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-slate-900">
                          {item.title}
                        </p>
                        <StatusBadge
                          label={item.type}
                          tone={
                            item.type === 'warranty'
                              ? 'amber'
                              : item.type === 'service'
                                ? 'purple'
                                : 'blue'
                          }
                        />
                        {tab === 'inbox' && !item.isRead ? (
                          <span className="h-2 w-2 rounded-full bg-blue-600" />
                        ) : null}
                      </div>
                      <p className="text-sm text-slate-600">{item.message}</p>
                      <p className="text-xs text-slate-400">
                        {formatDate(item.createdAt, true)}
                        {item.recipientCount !== undefined
                          ? ` • ${item.recipientCount} recipients`
                          : ''}
                        {item.planSlug ? ` • Plan: ${item.planSlug}` : ''}
                      </p>
                    </div>

                    {tab === 'inbox' ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {!item.isRead ? (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(item)}
                            title="Mark read"
                            className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50 cursor-pointer"
                          >
                            <CheckCheck className="h-4 w-4" />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          title="Delete notification"
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            {totalPages > 1 ? (
              <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span>
                  Page <strong>{page}</strong> of <strong>{totalPages}</strong>
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </>
      )}

      <CommonModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Notification?"
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Permanently remove notification{' '}
            <strong>{deleteTarget?.title}</strong> from your inbox?
          </p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleteMutation.isPending}
              onClick={handleDeleteConfirm}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </CommonModal>
    </div>
  );
}
