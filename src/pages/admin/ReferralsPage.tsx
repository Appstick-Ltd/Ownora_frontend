import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Gift,
  RefreshCw,
  Settings,
  Sliders,
  Users,
} from 'lucide-react';
import { Modal } from '../../components/Modal';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate } from '../../lib/format';
import type {
  AdminReferralItem,
  AdminReferralSettings,
  AdminReferralsResult,
  SubscriptionPlanItem,
} from '../../lib/types';

export function ReferralsPage() {
  const toast = useToast();

  const [data, setData] = useState<AdminReferralsResult | null>(null);
  const [settings, setSettings] = useState<AdminReferralSettings>({
    isEnabled: true,
    rewardPlanSlug: 'premium-monthly',
    rewardProDaysPerReferral: 7,
    refereeBonusDays: 3,
    maxReferralsPerUser: 50,
  });
  const [plans, setPlans] = useState<SubscriptionPlanItem[]>([]);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [editTarget, setEditTarget] = useState<AdminReferralItem | null>(null);
  const [nextStatus, setNextStatus] = useState<'pending' | 'rewarded' | 'rejected'>('rewarded');
  const [adminNote, setAdminNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadReferrals = useCallback(async () => {
    setLoading(true);
    try {
      const [res, cfg] = await Promise.all([
        adminApi.listAdminReferrals({ page, limit: 12, search, status }),
        adminApi.getReferralSettings(),
      ]);
      setData(res);
      setSettings(cfg);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to load referrals.',
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status, toast]);

  useEffect(() => {
    void loadReferrals();
  }, [loadReferrals]);

  useEffect(() => {
    adminApi
      .listSubscriptionPlans({ limit: 50 })
      .then((res) => setPlans(res.items))
      .catch(() => {});
  }, []);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const { data: updated, msg } = await adminApi.updateReferralSettings(settings);
      setSettings(updated);
      toast.success(msg);
      setSettingsOpen(false);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to save referral settings.',
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUpdateStatus = async (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setUpdatingStatus(true);
    try {
      const msg = await adminApi.updateReferralStatus(editTarget.id, {
        status: nextStatus,
        adminNote: adminNote.trim() || undefined,
      });
      toast.success(msg);
      setEditTarget(null);
      await loadReferrals();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to update status.',
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Referral Program
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track user invitations, approve rewards, and configure Pro bonus rules.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5" />
            Reward Rules
          </button>
          <button
            type="button"
            onClick={loadReferrals}
            className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Referrals"
          value={(data?.totalReferrals ?? 0).toLocaleString()}
          icon={Gift}
          accent="blue"
        />
        <StatCard
          title="Rewarded Invites"
          value={(data?.rewardedCount ?? 0).toLocaleString()}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Pending Review"
          value={(data?.pendingCount ?? 0).toLocaleString()}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Reward Per Referral"
          value={`${settings.rewardProDaysPerReferral}d Pro`}
          hint={
            settings.isEnabled
              ? `Referee bonus: +${settings.refereeBonusDays}d`
              : 'Program paused'
          }
          icon={Sliders}
          accent="purple"
          badge={settings.isEnabled ? 'Active' : 'Paused'}
        />
      </div>

      {/* Top Referrers Leaderboard */}
      {data && data.topReferrers.length > 0 ? (
        <div className="ownora-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Award className="h-4.5 w-4.5 text-amber-500" />
            <h2 className="text-sm font-bold text-slate-900">Top Referrers</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.topReferrers.slice(0, 4).map((tr, i) => (
              <div
                key={`${tr.userId}-${i}`}
                className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    #{i + 1} {tr.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {tr.referralCode || tr.email || 'Member'}
                  </p>
                </div>
                <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 tabular-nums shrink-0">
                  {tr.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Filter Bar */}
      <div className="ownora-card p-4 flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search referrer, referee, or code..."
          className="flex-1 min-w-56 rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
        />

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="rewarded">Rewarded</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Referrals Table */}
      <div className="ownora-card overflow-hidden">
        {loading && !data ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading referral records...
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
            <Users className="h-8 w-8 text-slate-300" />
            <p>No referral activity found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Referrer</th>
                  <th className="py-3.5 px-4">Invited User</th>
                  <th className="py-3.5 px-4">Code</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {data.items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{item.referrerName}</p>
                      <p className="text-xs text-slate-500">{item.referrerEmail || '—'}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800">{item.refereeName}</p>
                      <p className="text-xs text-slate-500">{item.refereeEmail || '—'}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <code className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        {item.referralCode || '—'}
                      </code>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge
                        label={item.status}
                        tone={
                          item.status === 'rewarded'
                            ? 'emerald'
                            : item.status === 'rejected'
                              ? 'red'
                              : 'amber'
                        }
                      />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditTarget(item);
                          setNextStatus(
                            (item.status as 'pending' | 'rewarded' | 'rejected') ||
                              'rewarded',
                          );
                          setAdminNote(item.adminNote || '');
                        }}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 cursor-pointer"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.totalPages > 1 ? (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              Page <strong>{page}</strong> of <strong>{data.totalPages}</strong>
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
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Referral Settings Modal */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Referral Reward Rules"
        subtitle="Configure Pro bonus days granted per verified referral"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 cursor-pointer">
            <span className="text-sm font-semibold text-slate-800">
              Enable Referral Program
            </span>
            <input
              type="checkbox"
              checked={settings.isEnabled}
              onChange={(e) =>
                setSettings((s) => ({ ...s, isEnabled: e.target.checked }))
              }
              className="h-4 w-4 text-blue-600 rounded"
            />
          </label>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reward Plan Slug
            </label>
            <select
              value={settings.rewardPlanSlug}
              onChange={(e) =>
                setSettings((s) => ({ ...s, rewardPlanSlug: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
            >
              {plans.length > 0 ? (
                plans.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.name} ({p.slug})
                  </option>
                ))
              ) : (
                <option value="premium-monthly">premium-monthly</option>
              )}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Referrer Reward (Days)
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={settings.rewardProDaysPerReferral}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    rewardProDaysPerReferral: Number(e.target.value) || 1,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Invited Bonus (Days)
              </label>
              <input
                type="number"
                min={0}
                max={365}
                value={settings.refereeBonusDays}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    refereeBonusDays: Number(e.target.value) || 0,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Max Referrals Per User (0 = Unlimited)
            </label>
            <input
              type="number"
              min={0}
              max={10000}
              value={settings.maxReferralsPerUser}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  maxReferralsPerUser: Number(e.target.value) || 0,
                }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingSettings}
              className="rounded-xl ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {savingSettings ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Referral Status Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Update Referral Status"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reward Status
            </label>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as typeof nextStatus)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="rewarded">Rewarded</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Admin Note (Optional)
            </label>
            <input
              type="text"
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Verified referral manually"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditTarget(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updatingStatus}
              className="rounded-xl ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {updatingStatus ? 'Updating...' : 'Save Status'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
