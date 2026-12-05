import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BellRing,
  CreditCard,
  DollarSign,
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
import { DualBarChart, RevenueAreaChart } from '../../components/AnalyticsCharts';
import { StatCard } from '../../components/StatCard';
import { StatusBadge, formatEventLabel, toneForSubscriptionStatus } from '../../components/StatusBadge';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate, formatMoney } from '../../lib/format';
import type {
  AdminDashboardCharts,
  AdminDashboardStats,
  DashboardChartRange,
} from '../../lib/types';

const CHART_RANGES: { value: DashboardChartRange; label: string }[] = [
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '6m', label: '6M' },
  { value: '1y', label: '1Y' },
];

export function DashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [charts, setCharts] = useState<AdminDashboardCharts | null>(null);
  const [range, setRange] = useState<DashboardChartRange>('6m');
  const [loading, setLoading] = useState(true);
  const [chartsLoading, setChartsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);

  const loadCharts = useCallback(async (selectedRange: DashboardChartRange) => {
    setChartsLoading(true);
    try {
      const chartData = await adminApi.getDashboardCharts(selectedRange);
      setCharts(chartData);
    } catch {
      // Keep non-blocking if charts endpoint has empty history initially.
    } finally {
      setChartsLoading(false);
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes] = await Promise.all([
        adminApi.getDashboard(),
        loadCharts(range),
      ]);
      setStats(statsRes);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load admin dashboard analytics.',
      );
    } finally {
      setLoading(false);
    }
  }, [loadCharts, range]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading && !stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 rounded-lg bg-slate-200" />
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-white border border-slate-200" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-2xl bg-white border border-slate-200" />
          <div className="h-72 rounded-2xl bg-white border border-slate-200" />
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="rounded-2xl bg-white border border-red-200 p-8 text-center space-y-4">
        <p className="text-red-700 font-semibold">{error}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const s = stats!;
  const warrantyTotal = Math.max(
    1,
    s.warrantiesActive + s.warrantiesExpiringSoon + s.warrantiesExpired,
  );
  const activePct = Math.round((s.warrantiesActive / warrantyTotal) * 100);
  const soonPct = Math.round((s.warrantiesExpiringSoon / warrantyTotal) * 100);
  const expiredPct = Math.round((s.warrantiesExpired / warrantyTotal) * 100);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Platform Analytics Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Live metrics across users, inventory, warranties, billing, and trends.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-xl bg-white border border-slate-200 p-1 shadow-xs">
            {CHART_RANGES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setRange(item.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  range === item.value
                    ? 'bg-slate-950 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowRaw((p) => !p)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            {showRaw ? 'Hide JSON' : 'Inspect JSON'}
          </button>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Users"
          value={s.usersTotal.toLocaleString()}
          hint={`${s.usersActive} active • ${s.usersVerified} verified`}
          icon={Users}
          accent="blue"
          badge={s.usersNewThisMonth > 0 ? `+${s.usersNewThisMonth}/mo` : undefined}
        />
        <StatCard
          title="Purchases Logged"
          value={s.purchasesTotal.toLocaleString()}
          hint={
            s.purchasesSpendTotal > 0
              ? `${formatMoney(s.purchasesSpendTotal, s.currency)} volume`
              : 'All user purchases'
          }
          icon={ShoppingBag}
          accent="cyan"
        />
        <StatCard
          title="Assets Valuation"
          value={formatMoney(s.assetsTotalValue, s.currency)}
          hint={`${s.assetsTotal.toLocaleString()} tracked assets`}
          icon={Wallet}
          accent="emerald"
        />
        <StatCard
          title="Subscription Revenue"
          value={formatMoney(s.revenueTotal, s.currency)}
          hint={`${s.subscriptionsActive} active • ${s.subscriptionsTrialing} trial`}
          icon={DollarSign}
          accent="purple"
        />
      </div>

      {/* Time-Series Analytics Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 ownora-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <TrendingUp className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Subscription Revenue Trend
                </h2>
                <p className="text-xs text-slate-500">
                  Revenue curve ({range.toUpperCase()})
                </p>
              </div>
            </div>
            {chartsLoading ? (
              <span className="text-[11px] text-slate-400">Loading...</span>
            ) : null}
          </div>
          <RevenueAreaChart
            points={charts?.points ?? []}
            currency={charts?.currency ?? s.currency}
          />
        </div>

        <div className="lg:col-span-6 ownora-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <BarChart3 className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Purchases vs Assets Activity
                </h2>
                <p className="text-xs text-slate-500">
                  Platform item creation ({range.toUpperCase()})
                </p>
              </div>
            </div>
          </div>
          <DualBarChart
            points={charts?.points ?? []}
            mode="inventory"
            primaryLabel="Purchases"
            secondaryLabel="Assets"
          />
        </div>

        <div className="lg:col-span-12 ownora-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  User Signup Growth
                </h2>
                <p className="text-xs text-slate-500">
                  New registrations across the selected period
                </p>
              </div>
            </div>
          </div>
          <DualBarChart
            points={charts?.points ?? []}
            mode="users"
            primaryLabel="New Signups"
          />
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 ownora-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Warranty Coverage Health
                </h2>
                <p className="text-xs text-slate-500">
                  Platform-wide protection breakdown
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {s.warrantiesActive + s.warrantiesExpiringSoon + s.warrantiesExpired} Total
            </span>
          </div>

          <div className="space-y-4">
            {[
              {
                label: 'Active Warranties',
                count: s.warrantiesActive,
                pct: activePct,
                bar: 'bg-emerald-500',
              },
              {
                label: 'Expiring Soon',
                count: s.warrantiesExpiringSoon,
                pct: soonPct,
                bar: 'bg-amber-500',
              },
              {
                label: 'Expired',
                count: s.warrantiesExpired,
                pct: expiredPct,
                bar: 'bg-red-500',
              },
            ].map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700">{row.label}</span>
                  <span className="text-slate-500 tabular-nums">
                    <strong className="text-slate-900">{row.count}</strong> ({row.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.bar} transition-all duration-300`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 ownora-card p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Subscription &amp; Quick Shortcuts
              </h2>
              <p className="text-xs text-slate-500">
                Active subscribers, trials &amp; platform tools
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-emerald-50/75 border border-emerald-200/60 p-4">
              <p className="text-xs font-medium text-emerald-800">Active Paid</p>
              <p className="text-2xl font-bold text-emerald-950 mt-1 tabular-nums">
                {s.subscriptionsActive}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50/75 border border-blue-200/60 p-4">
              <p className="text-xs font-medium text-blue-800">Trialing</p>
              <p className="text-2xl font-bold text-blue-950 mt-1 tabular-nums">
                {s.subscriptionsTrialing}
              </p>
            </div>
            <div className="rounded-xl bg-red-50/75 border border-red-200/60 p-4">
              <p className="text-xs font-medium text-red-800">Cancelled</p>
              <p className="text-2xl font-bold text-red-950 mt-1 tabular-nums">
                {s.subscriptionsCancelled}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { to: '/admin/notifications', label: 'Push Broadcast', icon: BellRing },
              { to: '/admin/referrals', label: 'Referrals', icon: Gift },
              { to: '/admin/monitor', label: 'Monitor', icon: Activity },
              { to: '/admin/users', label: 'Users', icon: Users },
              { to: '/admin/plans', label: 'Plans', icon: Package },
              { to: '/admin/subscriptions', label: 'Billing', icon: CreditCard },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <item.icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      {(s.recentUsers.length > 0 || s.recentTransactions.length > 0) && (
        <div className="grid lg:grid-cols-2 gap-6">
          {s.recentUsers.length > 0 ? (
            <div className="ownora-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900">Recent Users</h3>
                <Link
                  to="/admin/users"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="divide-y divide-slate-100">
                {s.recentUsers.slice(0, 5).map((u) => (
                  <div
                    key={u.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {u.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{u.email}</p>
                    </div>
                    <StatusBadge
                      label={u.isActive ? 'Active' : 'Suspended'}
                      tone={u.isActive ? 'emerald' : 'red'}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {s.recentTransactions.length > 0 ? (
            <div className="ownora-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  Recent Subscription Activity
                </h3>
                <Link
                  to="/admin/subscriptions"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="divide-y divide-slate-100">
                {s.recentTransactions.slice(0, 5).map((txn) => (
                  <div
                    key={txn.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {txn.planName} — {txn.userName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDate(txn.createdAt)}
                      </p>
                    </div>
                    <StatusBadge
                      label={formatEventLabel(txn.event)}
                      tone={toneForSubscriptionStatus(txn.event)}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}

      {showRaw ? (
        <div className="rounded-2xl bg-slate-950 text-slate-100 p-5 overflow-x-auto text-xs font-mono">
          <p className="text-slate-400 mb-2">Raw Dashboard + Charts Payload:</p>
          <pre>{JSON.stringify({ dashboard: s.raw, charts: charts?.raw }, null, 2)}</pre>
        </div>
      ) : null}
    </div>
  );
}
