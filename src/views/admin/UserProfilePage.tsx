'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Crown,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import {
  CommonTable,
  TableImage,
  type CommonTableColumn,
} from '../../components/common';
import { StatCard } from '../../components/StatCard';
import {
  StatusBadge,
  formatEventLabel,
  toneForSubscriptionStatus,
} from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate, formatMoney } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
import type {
  MonitorAssetItem,
  MonitorPurchaseItem,
  MonitorWarrantyItem,
  SubscriptionTransactionItem,
} from '../../lib/types';

type TabKey = 'purchases' | 'assets' | 'warranties' | 'subscriptions';

const PAGE_SIZE = 8;

function warrantyTone(status?: string) {
  return status === 'active'
    ? 'emerald'
    : status === 'expiring_soon'
      ? 'amber'
      : status === 'expired'
        ? 'red'
        : 'slate';
}

const label = (s?: string) =>
  s ? s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase()) : 'None';

const PURCHASE_COLUMNS: CommonTableColumn<MonitorPurchaseItem>[] = [
  {
    key: 'product',
    header: 'Product',
    render: (p) => (
      <div>
        <p className="font-semibold text-slate-900">{p.productName}</p>
        <p className="text-xs text-slate-500">
          {[p.categoryName, p.brandName].filter(Boolean).join(' • ') || '-'}
        </p>
      </div>
    ),
  },
  {
    key: 'channel',
    header: 'Channel',
    render: (p) => (
      <StatusBadge
        label={label(p.purchaseType)}
        tone={p.purchaseType === 'online' ? 'blue' : 'slate'}
      />
    ),
  },
  {
    key: 'asset',
    header: 'Asset',
    render: (p) => (
      <span className="text-xs text-slate-600">{p.addToAsset ? 'Yes' : 'No'}</span>
    ),
  },
  {
    key: 'amount',
    header: 'Amount',
    align: 'right',
    render: (p) => (
      <span className="font-bold text-slate-900 tabular-nums">
        {formatMoney(p.amount, p.currency)}
      </span>
    ),
  },
  {
    key: 'date',
    header: 'Date',
    render: (p) => (
      <span className="text-xs text-slate-500">
        {formatDate(p.purchaseDate ?? p.createdAt)}
      </span>
    ),
  },
];

const ASSET_COLUMNS: CommonTableColumn<MonitorAssetItem>[] = [
  {
    key: 'asset',
    header: 'Asset',
    render: (a) => (
      <div>
        <p className="font-semibold text-slate-900">{a.assetName}</p>
        <p className="text-xs text-slate-500">{a.categoryName || '-'}</p>
      </div>
    ),
  },
  {
    key: 'purchase',
    header: 'Purchase Value',
    align: 'right',
    render: (a) => (
      <span className="text-slate-600 tabular-nums">
        {formatMoney(a.purchaseValue, a.currency)}
      </span>
    ),
  },
  {
    key: 'current',
    header: 'Current Value',
    align: 'right',
    render: (a) => (
      <span className="font-bold text-emerald-700 tabular-nums">
        {formatMoney(a.currentValue, a.currency)}
      </span>
    ),
  },
  {
    key: 'warranty',
    header: 'Warranty',
    render: (a) => (
      <StatusBadge
        label={label(a.warrantyStatus)}
        tone={warrantyTone(a.warrantyStatus)}
      />
    ),
  },
];

const WARRANTY_COLUMNS: CommonTableColumn<MonitorWarrantyItem>[] = [
  {
    key: 'item',
    header: 'Item',
    render: (w) => (
      <div>
        <p className="font-semibold text-slate-900">{w.itemName}</p>
        {w.provider ? <p className="text-xs text-slate-500">{w.provider}</p> : null}
      </div>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (w) => (
      <StatusBadge label={label(w.status)} tone={warrantyTone(w.status)} />
    ),
  },
  {
    key: 'expiry',
    header: 'Expires',
    render: (w) => (
      <span className="text-xs text-slate-600">{formatDate(w.warrantyEndDate)}</span>
    ),
  },
  {
    key: 'left',
    header: 'Days Left',
    align: 'right',
    render: (w) => (
      <span className="font-semibold text-slate-700 tabular-nums">
        {w.daysRemaining !== undefined ? `${w.daysRemaining}d` : '-'}
      </span>
    ),
  },
];

const SUBSCRIPTION_COLUMNS: CommonTableColumn<SubscriptionTransactionItem>[] = [
  {
    key: 'event',
    header: 'Event',
    render: (t) => (
      <StatusBadge
        label={formatEventLabel(t.event)}
        tone={toneForSubscriptionStatus(t.event)}
      />
    ),
  },
  {
    key: 'plan',
    header: 'Plan',
    render: (t) => (
      <div>
        <p className="font-semibold text-slate-900">{t.planName}</p>
        {t.note ? <p className="text-xs text-slate-500">{t.note}</p> : null}
      </div>
    ),
  },
  {
    key: 'type',
    header: 'Type',
    render: (t) => (
      <StatusBadge
        label={t.isTrial ? 'Free Trial' : 'Paid'}
        tone={t.isTrial ? 'blue' : 'emerald'}
      />
    ),
  },
  {
    key: 'amount',
    header: 'Amount',
    align: 'right',
    render: (t) => (
      <span className="font-bold text-slate-900 tabular-nums">
        {formatMoney(t.amount, t.currency)}
      </span>
    ),
  },
  {
    key: 'date',
    header: 'Date',
    render: (t) => (
      <span className="text-xs text-slate-500">{formatDate(t.createdAt, true)}</span>
    ),
  },
];

function InfoRow({
  icon: Icon,
  title,
  value,
}: {
  icon: typeof Mail;
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <div className="h-8 w-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </p>
        <p className="text-sm font-semibold text-slate-800 truncate">{value}</p>
      </div>
    </div>
  );
}

export function UserProfilePage({ userId }: { userId: string }) {
  const toast = useToast();
  const [tab, setTab] = useState<TabKey>('purchases');
  const [pages, setPages] = useState<Record<TabKey, number>>({
    purchases: 1,
    assets: 1,
    warranties: 1,
    subscriptions: 1,
  });
  const setPage = (key: TabKey, p: number) =>
    setPages((prev) => ({ ...prev, [key]: p }));

  const detailsQuery = useQuery({
    queryKey: queryKeys.userDetails(userId),
    queryFn: () => adminApi.getUserDetails(userId),
  });

  const purchasesQuery = useQuery({
    queryKey: queryKeys.purchases({ page: pages.purchases, limit: PAGE_SIZE, userId }),
    queryFn: () =>
      adminApi.listAdminPurchases({ page: pages.purchases, limit: PAGE_SIZE, userId }),
  });
  const assetsQuery = useQuery({
    queryKey: queryKeys.assets({ page: pages.assets, limit: PAGE_SIZE, userId }),
    queryFn: () =>
      adminApi.listAdminAssets({ page: pages.assets, limit: PAGE_SIZE, userId }),
  });
  const warrantiesQuery = useQuery({
    queryKey: queryKeys.warranties({
      page: pages.warranties,
      limit: PAGE_SIZE,
      status: 'all',
      userId,
    }),
    queryFn: () =>
      adminApi.listAdminWarranties({
        page: pages.warranties,
        limit: PAGE_SIZE,
        status: 'all',
        userId,
      }),
  });
  // Full (capped) warranty list only to compute the health summary.
  const warrantySummaryQuery = useQuery({
    queryKey: queryKeys.warranties({ page: 1, limit: 100, status: 'all', userId }),
    queryFn: () =>
      adminApi.listAdminWarranties({ page: 1, limit: 100, status: 'all', userId }),
  });

  useEffect(() => {
    if (detailsQuery.error) {
      toast.error(
        detailsQuery.error instanceof ApiError
          ? detailsQuery.error.message
          : 'Failed to load user profile.',
      );
    }
  }, [detailsQuery.error, toast]);

  const user = detailsQuery.data;

  const warrantyCounts = useMemo(() => {
    const items = warrantySummaryQuery.data?.items ?? [];
    return {
      active: items.filter((w) => w.status === 'active').length,
      soon: items.filter((w) => w.status === 'expiring_soon').length,
      expired: items.filter((w) => w.status === 'expired').length,
      total: warrantySummaryQuery.data?.total ?? items.length,
    };
  }, [warrantySummaryQuery.data]);

  if (detailsQuery.isPending) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-5 w-32 rounded bg-slate-200" />
        <div className="h-52 rounded-2xl bg-white border border-slate-200" />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-white border border-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to users
        </Link>
        <div className="rounded-2xl bg-white border border-red-200 p-10 text-center text-red-700 font-semibold">
          User could not be loaded.
        </div>
      </div>
    );
  }

  const sub = user.subscription;
  const currency = user.currency;

  const tabs: { key: TabKey; label: string; count: number; icon: typeof Mail }[] = [
    { key: 'purchases', label: 'Purchases', count: purchasesQuery.data?.total ?? user.purchasesCount, icon: ShoppingBag },
    { key: 'assets', label: 'Assets', count: assetsQuery.data?.total ?? user.assetsCount, icon: Wallet },
    { key: 'warranties', label: 'Warranties', count: warrantyCounts.total, icon: ShieldCheck },
    { key: 'subscriptions', label: 'Subscription History', count: user.subscriptionHistory.length, icon: CreditCard },
  ];

  const pagination = (key: TabKey, q: { data?: { totalPages: number; total: number } }) => ({
    page: pages[key],
    totalPages: q.data?.totalPages ?? 1,
    total: q.data?.total ?? 0,
    limit: PAGE_SIZE,
    onPageChange: (p: number) => setPage(key, p),
  });

  const errMsg = (e: unknown) =>
    e ? (e instanceof ApiError ? e.message : 'Failed to load records.') : null;

  return (
    <div className="space-y-6">
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-700 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to users
      </Link>

      {/* Hero */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="h-24 ownora-blue-gradient" />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="rounded-full ring-4 ring-white bg-white shadow-sm w-fit">
              <TableImage
                src={user.avatar}
                alt={user.name}
                sizeClass="h-24 w-24"
                rounded="full"
                fallback={
                  <span className="text-3xl font-bold text-blue-700">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                }
              />
            </div>
            <div className="min-w-0 flex-1 sm:pb-1">
              <h1 className="text-2xl font-bold text-slate-950 tracking-tight truncate">
                {user.name}
              </h1>
              <p className="text-sm text-slate-500 truncate">{user.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:pb-1">
              <StatusBadge
                label={user.isActive ? 'Active' : 'Suspended'}
                tone={user.isActive ? 'emerald' : 'red'}
              />
              <StatusBadge
                label={user.isEmailVerified ? 'Email verified' : 'Unverified'}
                tone={user.isEmailVerified ? 'blue' : 'amber'}
              />
              <StatusBadge
                label={sub ? `${sub.planName || 'Pro'} • ${label(sub.status)}` : 'Free plan'}
                tone={sub ? toneForSubscriptionStatus(sub.status) : 'slate'}
              />
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-5 border-t border-slate-100">
            <InfoRow icon={Mail} title="Email" value={user.email || '-'} />
            <InfoRow icon={Calendar} title="Joined" value={formatDate(user.createdAt)} />
            <InfoRow icon={Clock} title="Last login" value={formatDate(user.lastLoginAt, true)} />
            <InfoRow icon={Wallet} title="Currency" value={currency} />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
        <StatCard
          title="Purchases"
          value={user.purchasesCount.toLocaleString()}
          hint={`${formatMoney(user.totalPurchasesAmount, currency)} spent`}
          icon={ShoppingBag}
          accent="cyan"
        />
        <StatCard
          title="Assets"
          value={user.assetsCount.toLocaleString()}
          hint="Tracked items"
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          title="Assets Value"
          value={formatMoney(user.totalAssetsValue, currency)}
          hint="Current valuation"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Warranties"
          value={warrantyCounts.total.toLocaleString()}
          hint={`${warrantyCounts.active} active • ${warrantyCounts.soon} expiring`}
          icon={ShieldCheck}
          accent="purple"
        />
      </div>

      {/* Subscription + warranty health */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 ring-1 ring-purple-100 flex items-center justify-center">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-950">Current Subscription</h2>
              <p className="text-xs text-slate-500">Plan, status and renewal</p>
            </div>
          </div>
          {sub ? (
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {[
                ['Plan', sub.planName || '-'],
                ['Status', label(sub.status)],
                ['Type', sub.isTrial ? 'Free trial' : 'Paid'],
                ['Auto-renew', sub.autoRenew ? 'On' : 'Off'],
                ['Started', formatDate(sub.startDate)],
                ['Ends', formatDate(sub.endDate ?? sub.trialEndsAt)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-slate-50/80 border border-slate-100 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{k}</p>
                  <p className="font-semibold text-slate-900 mt-0.5">{v}</p>
                </div>
              ))}
              {sub.note ? (
                <p className="sm:col-span-2 text-xs text-slate-500">Note: {sub.note}</p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-slate-500 rounded-xl bg-slate-50 border border-slate-100 p-4">
              This user is on the free plan.
            </p>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/90 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-950">Warranty Health</h2>
              <p className="text-xs text-slate-500">{warrantyCounts.total} covered items</p>
            </div>
          </div>
          {[
            ['Active', warrantyCounts.active, 'bg-emerald-500'],
            ['Expiring soon', warrantyCounts.soon, 'bg-amber-500'],
            ['Expired', warrantyCounts.expired, 'bg-red-500'],
          ].map(([k, n, color]) => {
            const pct = warrantyCounts.total
              ? Math.round((Number(n) / warrantyCounts.total) * 100)
              : 0;
            return (
              <div key={String(k)} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>{k}</span>
                  <span className="tabular-nums text-slate-900">{n}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 rounded-2xl bg-white border border-slate-200 p-1.5 shadow-2xs w-fit max-w-full">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                tab === t.key
                  ? 'bg-slate-950 text-white'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  tab === t.key ? 'bg-white/20' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {tab === 'purchases' ? (
          <CommonTable
            columns={PURCHASE_COLUMNS}
            data={purchasesQuery.data?.items ?? []}
            rowKey={(r) => r.id}
            loading={purchasesQuery.isPending || purchasesQuery.isFetching}
            error={errMsg(purchasesQuery.error)}
            emptyTitle="No purchases yet"
            pagination={pagination('purchases', purchasesQuery)}
          />
        ) : tab === 'assets' ? (
          <CommonTable
            columns={ASSET_COLUMNS}
            data={assetsQuery.data?.items ?? []}
            rowKey={(r) => r.id}
            loading={assetsQuery.isPending || assetsQuery.isFetching}
            error={errMsg(assetsQuery.error)}
            emptyTitle="No assets yet"
            pagination={pagination('assets', assetsQuery)}
          />
        ) : tab === 'warranties' ? (
          <CommonTable
            columns={WARRANTY_COLUMNS}
            data={warrantiesQuery.data?.items ?? []}
            rowKey={(r) => r.id}
            loading={warrantiesQuery.isPending || warrantiesQuery.isFetching}
            error={errMsg(warrantiesQuery.error)}
            emptyTitle="No warranties yet"
            pagination={pagination('warranties', warrantiesQuery)}
          />
        ) : (
          <CommonTable
            columns={SUBSCRIPTION_COLUMNS}
            data={user.subscriptionHistory}
            rowKey={(r) => r.id}
            emptyTitle="No subscription history"
          />
        )}
      </div>
    </div>
  );
}
