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


type SubscriptionRowStatus = { label: string; tone: 'blue' | 'emerald' | 'amber' | 'red' | 'purple' | 'slate' };

/** Current state of each history row. History is newest-first, so only the latest live row can be active. */
function subscriptionRowStatuses(
  items: SubscriptionTransactionItem[],
): Map<string, SubscriptionRowStatus> {
  const out = new Map<string, SubscriptionRowStatus>();
  const now = Date.now();
  let currentTaken = false;
  for (const t of items) {
    const ev = (t.event || '').toLowerCase();
    const ended = t.expiresAt ? new Date(t.expiresAt).getTime() < now : false;
    if (ev === 'cancelled') {
      out.set(t.id, { label: 'Cancelled', tone: 'red' });
    } else if (ev === 'expired' || ended) {
      out.set(t.id, { label: 'Expired', tone: 'red' });
    } else if (ev === 'referral_reward') {
      out.set(t.id, { label: 'Bonus', tone: 'purple' });
    } else if (currentTaken) {
      out.set(t.id, { label: 'Replaced', tone: 'slate' });
    } else {
      currentTaken = true;
      out.set(
        t.id,
        t.isTrial
          ? { label: 'Trialing', tone: 'blue' }
          : { label: 'Active', tone: 'emerald' },
      );
    }
  }
  return out;
}

function buildSubscriptionColumns(
  statuses: Map<string, SubscriptionRowStatus>,
): CommonTableColumn<SubscriptionTransactionItem>[] {
  return [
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
    key: 'status',
    header: 'Status',
    render: (t) => {
      const st = statuses.get(t.id) ?? { label: 'Unknown', tone: 'slate' as const };
      return <StatusBadge label={st.label} tone={st.tone} />;
    },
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
}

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
    <div className="flex items-center gap-3 min-w-0 rounded-lg bg-slate-50/80 border border-slate-100 px-3.5 py-3">
      <div className="h-9 w-9 rounded-lg bg-white text-blue-600 ring-1 ring-slate-200 flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </p>
        <p className="text-sm font-semibold text-slate-900 truncate">{value}</p>
      </div>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  tint,
  title,
  subtitle,
  right,
}: {
  icon: typeof Mail;
  tint: string;
  title: string;
  subtitle: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`h-10 w-10 rounded-lg flex items-center justify-center ring-1 shrink-0 ${tint}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-slate-950 leading-tight">
            {title}
          </h2>
          <p className="text-xs text-slate-500 truncate">{subtitle}</p>
        </div>
      </div>
      {right}
    </div>
  );
}

const MS_DAY = 24 * 60 * 60 * 1000;

/** Donut chart for the warranty split (SVG, no extra dependency). */
function WarrantyDonut({
  active,
  soon,
  expired,
}: {
  active: number;
  soon: number;
  expired: number;
}) {
  const total = active + soon + expired;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const segments = [
    { value: active, color: '#10b981' },
    { value: soon, color: '#f59e0b' },
    { value: expired, color: '#ef4444' },
  ];
  let offset = 0;
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="12" />
        {total > 0
          ? segments.map((seg, i) => {
              if (seg.value === 0) return null;
              const len = (seg.value / total) * circumference;
              const el = (
                <circle
                  key={i}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="12"
                  strokeDasharray={`${len} ${circumference - len}`}
                  strokeDashoffset={-offset}
                  strokeLinecap="butt"
                />
              );
              offset += len;
              return el;
            })
          : null}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold text-slate-950 tabular-nums">
          {total}
        </span>
        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
          Warranties
        </span>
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
        <div className="h-52 rounded-lg bg-white border border-slate-200" />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-lg bg-white border border-slate-200" />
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
        <div className="rounded-lg bg-white border border-red-200 p-10 text-center text-red-700 font-semibold">
          User could not be loaded.
        </div>
      </div>
    );
  }

  const sub = user.subscription;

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
      <div className="rounded-lg bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="relative h-28 ownora-blue-gradient overflow-hidden">
          <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
          <div className="absolute right-24 -bottom-20 h-48 w-48 rounded-full bg-white/10" />
          <div className="absolute left-1/3 -top-10 h-24 w-24 rounded-full bg-white/5" />
        </div>
        <div className="px-6 pb-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4 sm:gap-5 min-w-0">
              <div className="relative z-10 -mt-12 h-24 w-24 rounded-full ring-4 ring-white bg-white shadow-md shrink-0 overflow-hidden">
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
              <div className="min-w-0 pt-2 sm:pt-3">
                <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight truncate">
                  {user.name}
                </h1>
                <p className="text-sm text-slate-500 truncate">{user.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1 lg:pt-3 lg:justify-end">
              <StatusBadge
                label={user.isActive ? 'Active' : 'Suspended'}
                tone={user.isActive ? 'emerald' : 'red'}
              />
              <StatusBadge
                label={user.isEmailVerified ? 'Email verified' : 'Unverified'}
                tone={user.isEmailVerified ? 'blue' : 'amber'}
              />
              <StatusBadge
                label={sub ? `${sub.planName || 'Pro'} • ${label(sub.status)}` : 'No plan'}
                tone={sub ? toneForSubscriptionStatus(sub.status) : 'slate'}
              />
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <InfoRow icon={Mail} title="Email" value={user.email || '-'} />
            <InfoRow icon={Calendar} title="Joined" value={formatDate(user.createdAt)} />
            <InfoRow icon={Clock} title="Last login" value={formatDate(user.lastLoginAt, true)} />
            <InfoRow
              icon={Crown}
              title={sub?.isTrial ? 'Trial ends' : 'Plan ends'}
              value={sub ? formatDate(sub.endDate ?? sub.trialEndsAt) : 'No plan'}
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
        <StatCard
          title="Purchases"
          value={user.purchasesCount.toLocaleString()}
          hint={`${formatMoney(user.totalPurchasesAmount)} spent`}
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
          value={formatMoney(user.totalAssetsValue)}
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
        <div className="lg:col-span-7 rounded-lg bg-white border border-slate-200/90 p-6 shadow-2xs space-y-5">
          <SectionHeader
            icon={Crown}
            tint="bg-purple-50 text-purple-600 ring-purple-100"
            title="Current Subscription"
            subtitle="Plan, status and renewal"
            right={
              sub ? (
                <StatusBadge
                  label={label(sub.status)}
                  tone={toneForSubscriptionStatus(sub.status)}
                />
              ) : undefined
            }
          />
          {sub ? (
            <>
              <div className="rounded-lg bg-gradient-to-br from-slate-50 to-blue-50/50 border border-slate-100 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                      Plan
                    </p>
                    <p className="text-lg font-extrabold text-slate-950 truncate">
                      {sub.planName || '-'}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      sub.isTrial
                        ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                        : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                    }`}
                  >
                    {sub.isTrial ? 'Free trial' : 'Paid'}
                  </span>
                </div>
                {(() => {
                  const start = sub.startDate ? new Date(sub.startDate).getTime() : NaN;
                  const endRaw = sub.endDate ?? sub.trialEndsAt;
                  const end = endRaw ? new Date(endRaw).getTime() : NaN;
                  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
                    return null;
                  }
                  const now = Date.now();
                  const pct = Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
                  const daysLeft = Math.ceil((end - now) / MS_DAY);
                  return (
                    <div className="mt-4 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-500">Billing period</span>
                        <span className={daysLeft <= 7 ? 'text-amber-600' : 'text-slate-700'}>
                          {daysLeft > 0 ? `${daysLeft} days left` : 'Ended'}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white ring-1 ring-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full ownora-blue-gradient"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
              {user.subscriptionDays ? (
                <div className="rounded-lg border border-slate-100 p-4 space-y-3">
                  <div className="flex items-end justify-between">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                      Days calculation
                    </p>
                    <p className="text-sm font-extrabold text-slate-950">
                      {user.subscriptionDays.totalDays} days total
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                    {[
                      ['Plan days', user.subscriptionDays.planDays, 'text-slate-900'],
                      ['Carried over', user.subscriptionDays.carriedDays, 'text-blue-700'],
                      ['Referral reward', user.subscriptionDays.rewardDays, 'text-emerald-700'],
                      ['Remaining', user.subscriptionDays.remainingDays, 'text-amber-700'],
                    ].map(([k, v, c]) => (
                      <div key={String(k)} className="rounded-lg bg-slate-50 px-3 py-2">
                        <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">{k}</p>
                        <p className={`font-extrabold ${c}`}>
                          {v} <span className="text-xs font-semibold">days</span>
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500">
                    {user.subscriptionDays.planDays} plan + {user.subscriptionDays.carriedDays} carried + {user.subscriptionDays.rewardDays} referral = {user.subscriptionDays.totalDays} days
                    {' • '}used {user.subscriptionDays.usedDays}, {user.subscriptionDays.remainingDays} left
                    {user.subscriptionDays.provider ? ` • source: ${user.subscriptionDays.provider}` : ''}
                  </p>
                  <p className="text-xs text-slate-500">
                    Referred {user.subscriptionDays.referralsMade} user(s)
                    {user.subscriptionDays.referredBy
                      ? ` • joined via ${user.subscriptionDays.referredBy.name || user.subscriptionDays.referredBy.email}`
                      : ''}
                    . Carried/referral figures are lifetime totals.
                  </p>
                </div>
              ) : null}
              <div className="grid sm:grid-cols-3 gap-3 text-sm">
                {[
                  ['Auto-renew', sub.autoRenew ? 'On' : 'Off'],
                  ['Started', formatDate(sub.startDate)],
                  ['Ends', formatDate(sub.endDate ?? sub.trialEndsAt)],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-slate-50/80 border border-slate-100 px-4 py-3">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">{k}</p>
                    <p className="font-semibold text-slate-900 mt-0.5">{v}</p>
                  </div>
                ))}
              </div>
              {sub.note ? (
                <p className="text-xs text-slate-500">Note: {sub.note}</p>
              ) : null}
            </>
          ) : (
            <p className="text-sm text-slate-500 rounded-lg bg-slate-50 border border-slate-100 p-4">
              This user has no active subscription.
            </p>
          )}
        </div>

        <div className="lg:col-span-5 rounded-lg bg-white border border-slate-200/90 p-6 shadow-2xs space-y-5">
          <SectionHeader
            icon={ShieldCheck}
            tint="bg-emerald-50 text-emerald-600 ring-emerald-100"
            title="Warranty Health"
            subtitle={`${warrantyCounts.total} covered items`}
          />
          <div className="flex items-center gap-6">
            <WarrantyDonut
              active={warrantyCounts.active}
              soon={warrantyCounts.soon}
              expired={warrantyCounts.expired}
            />
            <ul className="flex-1 space-y-2.5">
              {[
                ['Active', warrantyCounts.active, 'bg-emerald-500'],
                ['Expiring soon', warrantyCounts.soon, 'bg-amber-500'],
                ['Expired', warrantyCounts.expired, 'bg-red-500'],
              ].map(([k, n, dot]) => (
                <li
                  key={String(k)}
                  className="flex items-center justify-between rounded-lg bg-slate-50/80 border border-slate-100 px-3 py-2"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                    <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
                    {k}
                  </span>
                  <span className="text-sm font-extrabold text-slate-950 tabular-nums">
                    {n}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 rounded-lg bg-white border border-slate-200 p-1.5 shadow-2xs w-fit max-w-full">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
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
            columns={buildSubscriptionColumns(subscriptionRowStatuses(user.subscriptionHistory))}
            data={user.subscriptionHistory}
            rowKey={(r) => r.id}
            emptyTitle="No subscription history"
          />
        )}
      </div>
    </div>
  );
}
