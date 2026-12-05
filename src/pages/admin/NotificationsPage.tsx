import { useCallback, useEffect, useState, type FormEvent } from 'react';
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
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate } from '../../lib/format';
import type { AdminNotificationItem, SubscriptionPlanItem } from '../../lib/types';

export function NotificationsPage() {
  const toast = useToast();

  const [tab, setTab] = useState<'inbox' | 'broadcast' | 'history'>('inbox');
  const [items, setItems] = useState<AdminNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Broadcast form
  const [plans, setPlans] = useState<SubscriptionPlanItem[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<'warranty' | 'service' | 'purchase' | 'account'>('account');
  const [audience, setAudience] = useState<'all' | 'plan' | 'selected'>('all');
  const [planSlug, setPlanSlug] = useState('');
  const [userIdsText, setUserIdsText] = useState('');
  const [forceDeliver, setForceDeliver] = useState(false);
  const [sending, setSending] = useState(false);

  const loadData = useCallback(async () => {
    if (tab === 'broadcast') return;
    setLoading(true);
    try {
      if (tab === 'inbox') {
        const res = await adminApi.listAdminNotifications({
          page,
          limit: 15,
          status: statusFilter,
          type: typeFilter,
        });
        setItems(res.items);
        setUnreadCount(res.unreadCount);
        setTotalPages(res.totalPages);
      } else {
        const res = await adminApi.listAdminNotificationHistory({
          page,
          limit: 15,
          search,
          type: typeFilter,
        });
        setItems(res.items);
        setTotalPages(res.totalPages);
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to load notifications.',
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, tab, toast, typeFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    adminApi
      .listSubscriptionPlans({ limit: 50, isActive: 'true' })
      .then((res) => {
        setPlans(res.items);
        if (res.items.length > 0 && !planSlug) {
          setPlanSlug(res.items[0].slug);
        }
      })
      .catch(() => {});
  }, [planSlug]);

  const handleMarkRead = async (item: AdminNotificationItem) => {
    try {
      await adminApi.markAdminNotificationRead(item.id);
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, isRead: true } : x)),
      );
      setUnreadCount((c) => Math.max(0, c - (item.isRead ? 0 : 1)));
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to mark read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const msg = await adminApi.markAllAdminNotificationsRead();
      toast.success(msg);
      setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Action failed');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const msg = await adminApi.deleteAdminNotification(id);
      toast.success(msg);
      await loadData();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Delete failed');
    }
  };

  const handleSendBroadcast = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error('Title and message are required.');
      return;
    }

    const parsedIds = userIdsText
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (audience === 'selected' && parsedIds.length === 0) {
      toast.error('Please enter at least one target user ID.');
      return;
    }

    setSending(true);
    try {
      const msg = await adminApi.sendAdminNotification({
        title: title.trim(),
        message: message.trim(),
        type,
        ...(audience === 'plan' && planSlug ? { planSlug } : {}),
        ...(audience === 'selected' ? { userIds: parsedIds } : {}),
        forceDeliver,
      });
      toast.success(msg);
      setTitle('');
      setMessage('');
      setUserIdsText('');
      setTab('history');
      setPage(1);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to send notification.',
      );
    } finally {
      setSending(false);
    }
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
                Delivered via FCM and added to user notification inbox (/api/admin/notifications)
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notification Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. New Warranty Vault Update"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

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

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Message Body *
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a clear message for users' push banner and inbox..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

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
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                User IDs (comma separated)
              </label>
              <input
                type="text"
                value={userIdsText}
                onChange={(e) => setUserIdsText(e.target.value)}
                placeholder="674c..., 674d..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>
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
          <div className="ownora-card p-4 flex flex-wrap items-center gap-3">
            {tab === 'history' ? (
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search sent title or message..."
                className="flex-1 min-w-52 rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              />
            ) : (
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                <option value="all">All Alerts</option>
                <option value="unread">Unread Only</option>
              </select>
            )}

            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              <option value="">All Types</option>
              <option value="account">Account</option>
              <option value="warranty">Warranty</option>
              <option value="service">Service</option>
              <option value="purchase">Purchase</option>
            </select>

            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer ml-auto"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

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
                          onClick={() => handleDelete(item.id)}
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
    </div>
  );
}
