'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BellRing,
  Check,
  CheckCheck,
  History,
  Inbox,
  RefreshCw,
  Send,
  Trash2,
} from 'lucide-react';
import {
  PageHeader,
  CommonFormField,
  CommonInput,
  CommonModal,
  CommonSelect,
  CommonTextarea,
  ImageUpload,
  CommonTable,
  TableToolbar,
  TableImage,
  UserLink,
  type CommonTableColumn,
} from '../../components/common';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { queryKeys } from '../../lib/queries';
import type {
  AdminNotificationItem,
  AdminSendNotificationPayload,
} from '../../lib/types';

const EMAIL_RE = /([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi;

/** Wraps e-mail addresses in a message with a highlight. */
function highlightEmails(text: string) {
  return text.split(EMAIL_RE).map((part, i) =>
    i % 2 === 1 ? (
      <a
        key={i}
        href={gmailCompose(part)}
        target="_blank"
        rel="noopener noreferrer"
        title={`Send an email to ${part}`}
        onClick={(e) => e.stopPropagation()}
        className="cursor-pointer rounded-md bg-blue-50 px-1.5 py-0.5 font-semibold text-blue-700 ring-1 ring-blue-200/70 break-all hover:bg-blue-100 hover:underline underline-offset-2 transition-colors"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
}

/** Opens Gmail's compose window addressed to the given e-mail. */
const gmailCompose = (email: string) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;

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
    emails?: string;
  }>({});
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<'warranty' | 'service' | 'purchase' | 'account'>('account');
  const [audience, setAudience] = useState<'all' | 'plan' | 'selected'>('all');
  const [planSlug, setPlanSlug] = useState('');
  const [emailsText, setEmailsText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sendEmail, setSendEmail] = useState(true);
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
      setEmailsText('');
      setImageUrl('');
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
        emails: f.emails,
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
    const parsedEmails = [
      ...new Set(
        emailsText
          .split(/[,;\s]+/)
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
      ),
    ];

    setBroadcastErrors({});
    if (audience === 'selected') {
      const bad = parsedEmails.find((m) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m));
      if (parsedEmails.length === 0) {
        setBroadcastErrors({ emails: 'Enter at least one email address.' });
        return;
      }
      if (bad) {
        setBroadcastErrors({ emails: `"${bad}" is not a valid email.` });
        return;
      }
    }

    sendMutation.mutate({
      title: title.trim(),
      message: message.trim(),
      type,
      ...(audience === 'plan' && planSlug ? { planSlug } : {}),
      ...(audience === 'selected'
        ? { emails: parsedEmails, sendEmail }
        : {}),
      ...(imageUrl ? { imageUrl } : {}),
      forceDeliver,
    });
  };

  const typeTone = (t: string) =>
    ({
      warranty: 'bg-amber-50 text-amber-700 ring-amber-200/80',
      service: 'bg-violet-50 text-violet-700 ring-violet-200/80',
      purchase: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
      account: 'bg-blue-50 text-blue-700 ring-blue-200/80',
    })[t] ?? 'bg-slate-50 text-slate-700 ring-slate-200';

  const dateColumn: CommonTableColumn<AdminNotificationItem> = {
    key: 'date',
    header: 'Date',
    className: 'whitespace-nowrap',
    render: (item) => {
      const d = item.createdAt ? new Date(item.createdAt) : null;
      const valid = d && !Number.isNaN(d.getTime());
      return valid ? (
        <div>
          <p className="text-sm font-semibold text-slate-800">
            {d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
          <p className="text-xs text-slate-400">
            {d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
          </p>
        </div>
      ) : null;
    },
  };

  const messageColumn: CommonTableColumn<AdminNotificationItem> = {
    key: 'info',
    header: 'Information',
    render: (item) => {
      const unread = tab === 'inbox' && !item.isRead;
      return (
        <div className="min-w-[16rem] max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <p className={`text-sm text-slate-900 ${unread ? 'font-extrabold' : 'font-semibold'}`}>
              {item.title}
            </p>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ring-1 ${typeTone(item.type)}`}
            >
              {item.type}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600 leading-relaxed">
            {highlightEmails(item.message)}
          </p>
        </div>
      );
    },
  };

  const columns: CommonTableColumn<AdminNotificationItem>[] =
    tab === 'inbox'
      ? [
          dateColumn,
          {
            key: 'user',
            header: 'User',
            render: (item) =>
              item.actorName ? (
                <div className="flex items-center gap-3 min-w-[12rem]">
                  <TableImage
                    src={item.actorImage}
                    alt={item.actorName}
                    sizeClass="h-9 w-9"
                    rounded="full"
                    fallback={item.actorName.charAt(0).toUpperCase()}
                  />
                  <div className="min-w-0">
                    <UserLink
                      userId={item.actorId}
                      name={item.actorName}
                      className="text-sm font-semibold text-slate-900"
                    />
                    {item.actorEmail ? (
                      <a
                        href={gmailCompose(item.actorEmail)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Send an email to ${item.actorEmail}`}
                        className="cursor-pointer text-xs text-slate-500 break-all hover:text-blue-700 hover:underline underline-offset-2"
                      >
                        {item.actorEmail}
                      </a>
                    ) : (
                      <p className="text-xs text-slate-500">-</p>
                    )}
                  </div>
                </div>
              ) : null,
          },
          messageColumn,
          {
            key: 'status',
            header: 'Status',
            render: (item) =>
              item.isRead ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                  <CheckCheck className="h-3.5 w-3.5" /> Read
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" /> Unread
                </span>
              ),
          },
          {
            key: 'actions',
            header: 'Action',
            align: 'right',
            render: (item) => (
              <div className="flex items-center justify-end gap-1.5">
                {!item.isRead ? (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(item)}
                    title="Mark as read"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-white text-blue-600 hover:bg-blue-50 cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  title="Delete notification"
                  aria-label="Delete notification"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]
      : [
          dateColumn,
          messageColumn,
          {
            key: 'audience',
            header: 'Audience',
            render: (item) => (
              <div className="text-xs text-slate-600">
                <p className="font-semibold capitalize">{item.targetAudience ?? 'all'}</p>
                {item.planSlug ? <p className="text-slate-400">Plan: {item.planSlug}</p> : null}
              </div>
            ),
          },
          {
            key: 'recipients',
            header: 'Recipients',
            align: 'right',
            render: (item) =>
              item.recipientCount !== undefined ? (
                <span className="text-sm font-bold tabular-nums text-slate-800">
                  {item.recipientCount}
                </span>
              ) : null,
          },
        ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications &amp; Push Broadcasts"
        subtitle="Monitor admin alerts and broadcast live FCM push notifications to users."
        actions={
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
        }
      />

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
                { value: 'selected', label: 'Specific Users (Email)' },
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
            <div className="space-y-3">
              <CommonFormField
                label="User emails (comma or new line separated)"
                error={broadcastErrors.emails ?? broadcastErrors.userIds}
              >
                <CommonTextarea
                  rows={3}
                  invalid={Boolean(broadcastErrors.emails ?? broadcastErrors.userIds)}
                  value={emailsText}
                  onChange={(e) => {
                    setEmailsText(e.target.value);
                    setBroadcastErrors((p) => ({ ...p, emails: undefined, userIds: undefined }));
                  }}
                  placeholder="alice@example.com, bob@example.com"
                />
              </CommonFormField>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                Also send this message to their email inbox
              </label>
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Banner Image <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <p className="mb-2 text-[11px] text-slate-500">
              Shown in the push notification, inbox and email. JPG, PNG or WEBP, up to 1 MB.
            </p>
            <ImageUpload
              value={imageUrl}
              onChange={setImageUrl}
              className="h-36 w-full sm:w-72"
            />
          </div>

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
              ) : (
                <div className="inline-flex rounded-xl bg-slate-100 p-1">
                  {[
                    { v: 'all', l: 'All' },
                    { v: 'unread', l: `Unread${unreadCount > 0 ? ` (${unreadCount})` : ''}` },
                  ].map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => {
                        setStatusFilter(o.v);
                        setPage(1);
                      }}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        statusFilter === o.v
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {o.l}
                    </button>
                  ))}
                </div>
              )
            }
          >

            <div className="w-full sm:w-auto sm:min-w-[10rem] sm:max-w-[18rem]">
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

          <CommonTable
            columns={columns}
            data={items}
            rowKey={(item) => item.id}
            loading={loading}
            emptyTitle="No notifications found"
            emptyDescription={
              tab === 'inbox'
                ? 'New admin alerts will appear here.'
                : 'Sent broadcasts will appear here.'
            }
            pagination={{
              page,
              totalPages,
              total: activeQuery.data?.total ?? items.length,
              limit: 15,
              onPageChange: setPage,
            }}
          />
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
