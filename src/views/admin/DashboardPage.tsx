'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import gsap from 'gsap';
import {
  ArrowUpRight,
  BarChart3,
  BellRing,
  CreditCard,
  Crown,
  Gift,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import {
  ActivityAreaChart,
  DualBarChart,
  WarrantyDonutChart,
} from '../../components/AnalyticsCharts';
import { TableImage, UserLink } from '../../components/common';
import { StatCard } from '../../components/StatCard';
import {
  StatusBadge,
  formatEventLabel,
  toneForSubscriptionStatus,
} from '../../components/StatusBadge';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate, formatMoney } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
import type { DashboardChartRange } from '../../lib/types';

const CHART_RANGES: { value: DashboardChartRange; label: string }[] = [
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '6m', label: '6M' },
  { value: '1y', label: '1Y' },
];

export function DashboardPage() {
  const [range, setRange] = useState<DashboardChartRange>('6m');
  const [activityTab, setActivityTab] = useState<'users' | 'billing'>('users');
  const dashRef = useRef<HTMLDivElement | null>(null);
  const animatedOnceRef = useRef(false);

  const {
    data: stats,
    isPending: loading,
    isFetching: statsFetching,
    error: statsError,
    refetch: refetchDashboard,
  } = useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => adminApi.getDashboard(),
  });

  const { data: charts, isFetching: chartsLoading } = useQuery({
    queryKey: queryKeys.dashboardCharts(range),
    queryFn: () => adminApi.getDashboardCharts(range),
  });

  const loadDashboard = () => {
    void refetchDashboard();
  };

  const error = statsError
    ? statsError instanceof ApiError
      ? statsError.message
      : 'Failed to load admin dashboard analytics.'
    : null;

  const chartSummary = useMemo(() => {
    const pts = charts?.points ?? [];
    const totalSignups = pts.reduce((acc, p) => acc + p.users, 0);
    const totalPurchases = pts.reduce((acc, p) => acc + p.purchases, 0);
    const totalAssets = pts.reduce((acc, p) => acc + p.assets, 0);
    return { totalSignups, totalPurchases, totalAssets };
  }, [charts]);

  useEffect(() => {
    if (!stats || animatedOnceRef.current) return;
    const el = dashRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animatedOnceRef.current = true;
      return;
    }

    animatedOnceRef.current = true;
    const ctx = gsap.context(() => {
      gsap.from('.gsap-dash-item', {
        y: 18,
        autoAlpha: 0,
        duration: 0.58,
        stagger: 0.055,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      });
    }, el);

    return () => ctx.revert();
  }, [stats]);

  if (loading && !stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-72 rounded-lg bg-slate-200" />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-lg bg-white border border-slate-200"
            />
          ))}
        </div>
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 h-80 rounded-lg bg-white border border-slate-200" />
          <div className="lg:col-span-4 h-80 rounded-lg bg-white border border-slate-200" />
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="rounded-lg bg-white border border-red-200 p-10 text-center space-y-4">
        <p className="text-red-700 font-semibold">{error}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const s = stats!;

  return (
    <div ref={dashRef} className="space-y-6">
      {/* Header */}
      <div className="gsap-dash-item flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            <span className="font-semibold text-slate-700">
              {s.usersActive.toLocaleString()}
            </span>{' '}
            active users &bull;{' '}
            <span className="font-semibold text-slate-700">
              {s.warrantiesActive.toLocaleString()}
            </span>{' '}
            active warranties &bull; showing last {range.toUpperCase()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-lg bg-white border border-slate-200 p-1 shadow-2xs">
            {CHART_RANGES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setRange(item.value)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  range === item.value
                    ? 'ownora-blue-gradient text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={statsFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs hover:border-blue-300 hover:text-blue-700 disabled:opacity-60 cursor-pointer transition-colors"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${statsFetching ? 'animate-spin' : ''}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4.5">
        <div className="gsap-dash-item">
          <StatCard
            title="Total Users"
            href="/admin/users"
            value={s.usersTotal.toLocaleString()}
            hint={`${s.usersActive} active • ${s.usersVerified} verified`}
            icon={Users}
            accent="blue"
            badge={
              s.usersNewThisMonth > 0 ? `+${s.usersNewThisMonth}/mo` : undefined
            }
          />
        </div>
        <div className="gsap-dash-item">
          <StatCard
            title="Total Purchases"
            href="/admin/purchases"
            value={s.purchasesTotal.toLocaleString()}
            hint={
              s.purchasesSpendTotal > 0
                ? `${formatMoney(s.purchasesSpendTotal, s.currency)} volume`
                : 'All user purchases'
            }
            icon={ShoppingBag}
            accent="cyan"
          />
        </div>
        <div className="gsap-dash-item">
          <StatCard
            title="Assets Valuation"
            href="/admin/assets"
            value={formatMoney(s.assetsTotalValue, s.currency)}
            hint={`${s.assetsTotal.toLocaleString()} tracked assets`}
            icon={Wallet}
            accent="emerald"
          />
        </div>
        <div className="gsap-dash-item">
          <StatCard
            title="Active Subscriptions"
            href="/admin/subscriptions"
            value={(s.subscriptionsActive + s.subscriptionsTrialing).toLocaleString()}
            hint={`${s.subscriptionsActive} active • ${s.subscriptionsTrialing} trial`}
            icon={Crown}
            accent="purple"
          />
        </div>
      </div>

      {/* Primary Analytics Split Row (Area Trend + Warranty Donut) */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="gsap-dash-item lg:col-span-8 min-w-0 rounded-lg bg-white border border-slate-200/90 p-6 shadow-2xs space-y-5 transition-all duration-300 hover:border-blue-200 hover:shadow-md hover:shadow-blue-900/5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 ring-1 ring-blue-100 flex items-center justify-center shrink-0">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-950">
                  Purchases Activity Trend
                </h3>
                <p className="text-xs text-slate-500">
                  Personal purchases logged ({range.toUpperCase()})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Period Total
                </p>
                <p className="text-sm font-black text-slate-950 tabular-nums">
                  {chartSummary.totalPurchases.toLocaleString()} purchases
                </p>
              </div>
              {chartsLoading ? (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                  Updating...
                </span>
              ) : (
                <span className="rounded-lg bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                  Live
                </span>
              )}
            </div>
          </div>

          <ActivityAreaChart points={charts?.points ?? []} />
        </div>

        <div className="gsap-dash-item lg:col-span-4 rounded-lg bg-white border border-slate-200/90 p-6 shadow-2xs flex flex-col justify-between space-y-5 transition-all duration-300 hover:border-emerald-200 hover:shadow-md hover:shadow-emerald-900/5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-950">
                  Warranty Health
                </h3>
                <p className="text-xs text-slate-500">
                  Coverage distribution
                </p>
              </div>
            </div>
            <Link
              href="/admin/warranties"
              className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-0.5"
            >
              <span>Inspect</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <WarrantyDonutChart
            activeCount={s.warrantiesActive}
            soonCount={s.warrantiesExpiringSoon}
            expiredCount={s.warrantiesExpired}
          />
        </div>
      </div>

      {/* Activity & Growth Charts Row */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="gsap-dash-item lg:col-span-6 rounded-lg bg-white border border-slate-200/90 p-6 shadow-2xs space-y-4 transition-all duration-300 hover:border-cyan-200 hover:shadow-md hover:shadow-cyan-900/5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-cyan-50 text-cyan-600 ring-1 ring-cyan-100 flex items-center justify-center shrink-0">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-950">
                  Purchases vs Assets Activity
                </h3>
                <p className="text-xs text-slate-500">
                  Item creation volume ({range.toUpperCase()})
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 tabular-nums">
              {chartSummary.totalPurchases} / {chartSummary.totalAssets}
            </span>
          </div>

          <DualBarChart
            points={charts?.points ?? []}
            mode="inventory"
            primaryLabel="Purchases"
            secondaryLabel="Assets"
          />
        </div>

        <div className="gsap-dash-item lg:col-span-6 rounded-lg bg-white border border-slate-200/90 p-6 shadow-2xs space-y-4 transition-all duration-300 hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-900/5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 flex items-center justify-center shrink-0">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-950">
                  User Signup Growth
                </h3>
                <p className="text-xs text-slate-500">
                  New registrations across period
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 text-[11px] font-bold text-indigo-700 tabular-nums">
              +{chartSummary.totalSignups} signups
            </span>
          </div>

          <DualBarChart
            points={charts?.points ?? []}
            mode="users"
            primaryLabel="New Signups"
          />
        </div>
      </div>

      {/* Bottom Operational Row: Subscription Summary & Quick Actions + Live Activity */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="gsap-dash-item lg:col-span-5 rounded-lg bg-white border border-slate-200/90 p-6 shadow-2xs flex flex-col justify-between space-y-5 transition-all duration-300 hover:border-purple-200 hover:shadow-md hover:shadow-purple-900/5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 ring-1 ring-blue-100 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-950">
                Subscriptions &amp; Shortcuts
              </h3>
              <p className="text-xs text-slate-500">
                Member tiers and administrative actions
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-emerald-50/80 border border-emerald-200/70 p-3.5">
              <p className="text-[11px] font-bold text-emerald-800">
                Active Paid
              </p>
              <p className="text-2xl font-black text-emerald-950 mt-1 tabular-nums">
                {s.subscriptionsActive}
              </p>
            </div>
            <div className="rounded-lg bg-blue-50/80 border border-blue-200/70 p-3.5">
              <p className="text-[11px] font-bold text-blue-800">Trialing</p>
              <p className="text-2xl font-black text-blue-950 mt-1 tabular-nums">
                {s.subscriptionsTrialing}
              </p>
            </div>
            <div className="rounded-lg bg-red-50/80 border border-red-200/70 p-3.5">
              <p className="text-[11px] font-bold text-red-800">Cancelled</p>
              <p className="text-2xl font-black text-red-950 mt-1 tabular-nums">
                {s.subscriptionsCancelled}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                to: '/admin/users',
                label: 'Manage Users',
                icon: Users,
              },
              {
                to: '/admin/purchases',
                label: 'All Purchases',
                icon: ShoppingBag,
              },
              {
                to: '/admin/assets',
                label: 'All Assets',
                icon: Wallet,
              },
              {
                to: '/admin/notifications',
                label: 'Push Broadcast',
                icon: BellRing,
              },
              {
                to: '/admin/referrals',
                label: 'Referrals',
                icon: Gift,
              },
              {
                to: '/admin/plans',
                label: 'Plans & Tiers',
                icon: Package,
              },
              {
                to: '/admin/subscriptions',
                label: 'Subscription History',
                icon: CreditCard,
              },
            ].map((item) => (
              <Link
                key={item.to}
                href={item.to}
                className="group flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 transition-all"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <item.icon className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
              </Link>
            ))}
          </div>
        </div>

        <div className="gsap-dash-item lg:col-span-7 rounded-lg bg-white border border-slate-200/90 p-6 shadow-2xs flex flex-col justify-between transition-all duration-300 hover:border-blue-200 hover:shadow-md hover:shadow-blue-900/5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setActivityTab('users')}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    activityTab === 'users'
                      ? 'ownora-blue-gradient text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Recent Users ({s.recentUsers.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActivityTab('billing')}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    activityTab === 'billing'
                      ? 'ownora-blue-gradient text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Subscription Activity ({s.recentTransactions.length})
                </button>
              </div>

              <Link
                href={
                  activityTab === 'users'
                    ? '/admin/users'
                    : '/admin/subscriptions'
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
              >
                <span>View all</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {activityTab === 'users' ? (
              s.recentUsers.length > 0 ? (
                <div className="divide-y divide-slate-100 mt-2">
                  {s.recentUsers.slice(0, 6).map((u) => (
                    <div
                      key={u.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <TableImage
                          src={u.avatar}
                          alt={u.name}
                          sizeClass="h-9 w-9"
                          rounded="full"
                          fallback={(u.name || u.email || 'U').charAt(0).toUpperCase()}
                        />
                        <div className="min-w-0">
                          <UserLink
                            userId={u.id}
                            name={u.name}
                            className="block text-sm font-bold text-slate-950 truncate"
                          />
                          <p className="text-xs text-slate-500 truncate">
                            {u.email}
                          </p>
                        </div>
                      </div>
                      <StatusBadge
                        label={u.isActive ? 'Active' : 'Suspended'}
                        tone={u.isActive ? 'emerald' : 'red'}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-slate-400">
                  No recent user signups found.
                </div>
              )
            ) : s.recentTransactions.length > 0 ? (
              <div className="divide-y divide-slate-100 mt-2">
                {s.recentTransactions.slice(0, 6).map((txn) => (
                  <div
                    key={txn.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-950 truncate">
                          {txn.planName} &mdash;{' '}
                          <UserLink userId={txn.userId} name={txn.userName} />
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatDate(txn.createdAt)}
                        </p>
                      </div>
                    </div>
                    <StatusBadge
                      label={formatEventLabel(txn.event)}
                      tone={toneForSubscriptionStatus(txn.event)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400">
                No recent subscription events found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
