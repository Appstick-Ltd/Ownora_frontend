'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Award,
  CheckCircle2,
  Clock,
  Gift,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sliders,
  Trash2,
} from 'lucide-react';
import {
  PageHeader,
  CommonFormField,
  CommonInput,
  CommonModal,
  CommonSelect,
  CommonTable,
  TableToolbar,
  TableImage,
  UserLink,
  type CommonTableColumn,
} from '../../components/common';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
import type {
  AdminReferralItem,
  AdminReferralSettings,
} from '../../lib/types';

export function ReferralsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [settings, setSettings] = useState<AdminReferralSettings>({
    isEnabled: true,
    rewardPlanSlug: 'premium-monthly',
    referralsRequiredForReward: 1,
    rewardProDaysPerReferral: 7,
    refereeBonusDays: 3,
    maxReferralsPerUser: 50,
    milestones: [],
  });

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [editTarget, setEditTarget] = useState<AdminReferralItem | null>(null);
  const [nextStatus, setNextStatus] = useState<'pending' | 'rewarded' | 'rejected'>('rewarded');
  const [adminNote, setAdminNote] = useState('');

  const referralsQuery = useQuery({
    queryKey: queryKeys.referrals({ page, limit, search, status }),
    queryFn: () => adminApi.listAdminReferrals({ page, limit, search, status }),
  });

  const settingsQuery = useQuery({
    queryKey: queryKeys.referralSettings,
    queryFn: () => adminApi.getReferralSettings(),
  });

  useEffect(() => {
    if (settingsQuery.data) setSettings(settingsQuery.data);
  }, [settingsQuery.data]);

  useEffect(() => {
    if (referralsQuery.error) {
      toast.error(
        referralsQuery.error instanceof ApiError
          ? referralsQuery.error.message
          : 'Failed to load referrals.',
      );
    }
  }, [referralsQuery.error, toast]);

  const saveSettingsMutation = useMutation({
    mutationFn: (payload: AdminReferralSettings) =>
      adminApi.updateReferralSettings(payload),
    onSuccess: ({ data: updated, msg }) => {
      setSettings(updated);
      queryClient.setQueryData(queryKeys.referralSettings, updated);
      toast.success(msg);
      setSettingsOpen(false);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError
          ? err.message
          : 'Failed to save referral settings.',
      );
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: {
        status: 'pending' | 'rewarded' | 'rejected';
        adminNote?: string;
      };
    }) => adminApi.updateReferralStatus(id, payload),
    onSuccess: async (msg) => {
      toast.success(msg);
      setEditTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'referrals'] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to update status.',
      );
    },
  });

  const data = referralsQuery.data ?? null;
  const loading = referralsQuery.isPending || referralsQuery.isFetching;
  const savingSettings = saveSettingsMutation.isPending;
  const updatingStatus = updateStatusMutation.isPending;

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    saveSettingsMutation.mutate({
      ...settings,
      milestones: settings.milestones.filter(
        (m) => m.referrals > 0 && m.bonusDays > 0,
      ),
    });
  };

  const handleUpdateStatus = (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    updateStatusMutation.mutate({
      id: editTarget.id,
      payload: {
        status: nextStatus,
        adminNote: adminNote.trim() || undefined,
      },
    });
  };

  const columns: CommonTableColumn<AdminReferralItem>[] = [
    {
      key: 'referrer',
      header: 'Referrer',
      render: (item) => (
        <div className="flex items-center gap-3">
          <TableImage
            src={item.referrerImage}
            alt={item.referrerName}
            sizeClass="h-9 w-9"
            rounded="full"
            fallback={item.referrerName.charAt(0).toUpperCase()}
          />
          <div className="min-w-0">
            <UserLink
              userId={item.referrerId}
              name={item.referrerName}
              className="font-semibold text-slate-900"
            />
            <p className="text-xs text-slate-500">{item.referrerEmail || '-'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'referee',
      header: 'Invited User',
      render: (item) => (
        <div className="flex items-center gap-3">
          <TableImage
            src={item.refereeImage}
            alt={item.refereeName}
            sizeClass="h-9 w-9"
            rounded="full"
            fallback={item.refereeName.charAt(0).toUpperCase()}
          />
          <div className="min-w-0">
            <UserLink
              userId={item.refereeId}
              name={item.refereeName}
              className="font-medium text-slate-800"
            />
            <p className="text-xs text-slate-500">{item.refereeEmail || '-'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'code',
      header: 'Code',
      render: (item) => (
        <code className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {item.referralCode || '-'}
        </code>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <StatusBadge
          label={
            item.status === 'pending' ? 'Awaiting purchase' : item.status
          }
          tone={
            item.status === 'rewarded'
              ? 'emerald'
              : item.status === 'rejected'
                ? 'red'
                : 'amber'
          }
        />
      ),
    },
    {
      key: 'reward',
      header: 'Reward',
      render: (item) =>
        item.status === 'rewarded' && item.rewardDays ? (
          <span className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2 py-0.5 text-xs font-bold text-violet-700 tabular-nums">
            +{item.rewardDays} {item.rewardDays === 1 ? 'day' : 'days'}
          </span>
        ) : (
          <span className="text-xs text-slate-400">
            {item.status === 'pending'
              ? `${settings.rewardProDaysPerReferral}d on purchase`
              : item.status === 'rewarded'
                ? 'Counted · no days yet'
                : '-'}
          </span>
        ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (item) => (
        <span className="text-xs text-slate-500">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (item) => (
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
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Referral Program"
        subtitle={<>Rewards are granted only after the invited user buys a plan. Set how many free days referrers earn.</>}
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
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
          title="Awaiting Purchase"
          value={(data?.pendingCount ?? 0).toLocaleString()}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title={
            settings.referralsRequiredForReward > 1
              ? `Reward / ${settings.referralsRequiredForReward} Referrals`
              : 'Reward Per Referral'
          }
          value={`${settings.rewardProDaysPerReferral} days free`}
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
                className="rounded-lg bg-slate-50 border border-slate-200/80 p-3.5 flex items-center justify-between gap-3"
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
      <TableToolbar
        search={
          <CommonInput
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search referrer, referee, or code..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        }
      >
        <div className="w-full sm:w-auto sm:min-w-[10rem] sm:max-w-[18rem]">
          <CommonSelect
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="rewarded">Rewarded</option>
            <option value="pending">Awaiting purchase</option>
            <option value="rejected">Rejected</option>
          </CommonSelect>
        </div>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <Settings className="h-3.5 w-3.5" />
          Reward Management
        </button>
        <button
          type="button"
          onClick={() => void referralsQuery.refetch()}
          className="inline-flex items-center gap-2 rounded-lg ownora-blue-gradient px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </TableToolbar>

      {/* Common Table with Pagination */}
      <CommonTable
        columns={columns}
        data={data?.items ?? []}
        rowKey={(item) => item.id}
        loading={loading}
        emptyTitle="No referral activity found"
        emptyDescription="Referral invitations will appear here as members invite friends."
        pagination={{
          page,
          totalPages: data?.totalPages ?? 1,
          total: data?.total ?? 0,
          limit,
          onPageChange: setPage,
          onLimitChange: (next) => {
            setPage(1);
            setLimit(next);
          },
        }}
      />

      {/* Referral Settings Modal */}
      <CommonModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Reward Management"
        subtitle="Free days are added to the referrer's subscription after the invited user buys any plan."
        maxWidth="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="referral-settings-form"
              disabled={savingSettings}
              className="rounded-lg ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {savingSettings ? 'Saving...' : 'Save Settings'}
            </button>
          </>
        }
      >
        <form
          id="referral-settings-form"
          onSubmit={handleSaveSettings}
          className="space-y-4"
        >
          {/* Program switch */}
          <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3.5 cursor-pointer">
            <span>
              <span className="block text-sm font-bold text-slate-900">
                Referral Program
              </span>
              <span className="block text-xs text-slate-500">
                {settings.isEnabled
                  ? 'Active — users can invite friends and earn rewards.'
                  : 'Paused — no new rewards are granted.'}
              </span>
            </span>
            <span className="relative inline-flex shrink-0">
              <input
                type="checkbox"
                role="switch"
                checked={settings.isEnabled}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, isEnabled: e.target.checked }))
                }
                className="peer sr-only"
              />
              <span className="h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-blue-600" />
              <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
            </span>
          </label>

          {/* Referrer reward */}
          <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60">
              <h3 className="text-sm font-bold text-slate-900">Referrer reward</h3>
              <p className="text-xs text-slate-500">
                What the user who shares their code earns.
              </p>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-700">
                <span>Give</span>
                <div className="w-32">
                  <CommonInput
                    type="number"
                    min={1}
                    max={365}
                    aria-label="Reward days"
                    value={settings.rewardProDaysPerReferral}
                    rightElement={<span className="text-xs text-slate-400">Days</span>}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        rewardProDaysPerReferral: Number(e.target.value) || 1,
                      }))
                    }
                  />
                </div>
                <span>Free for every</span>
                <div className="w-28">
                  <CommonInput
                    type="number"
                    min={1}
                    max={1000}
                    aria-label="Referrals needed"
                    value={settings.referralsRequiredForReward}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        referralsRequiredForReward: Number(e.target.value) || 1,
                      }))
                    }
                  />
                </div>
                <span>
                  Successful {settings.referralsRequiredForReward === 1 ? 'referral' : 'referrals'}
                </span>
              </div>
              <p className="rounded-lg bg-blue-50/70 px-3 py-2 text-xs text-blue-800">
                {settings.referralsRequiredForReward <= 1
                  ? `Every successful referral earns the referrer ${settings.rewardProDaysPerReferral} free days.`
                  : `After every ${settings.referralsRequiredForReward} successful referrals the referrer earns ${settings.rewardProDaysPerReferral} free days.`}
              </p>
            </div>
          </section>

          {/* Invited user + limits */}
          <section className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 px-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-900">Invited user bonus</p>
                <p className="text-xs text-slate-500">
                  Free days the new user gets for joining with a code.
                </p>
              </div>
              <div className="w-full sm:w-36 sm:shrink-0">
                <CommonInput
                  type="number"
                  min={0}
                  max={365}
                  aria-label="Invited user bonus days"
                  value={settings.refereeBonusDays}
                  rightElement={<span className="text-xs text-slate-400">Days</span>}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      refereeBonusDays: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 px-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Max referrals per user
                </p>
                <p className="text-xs text-slate-500">Set 0 for unlimited.</p>
              </div>
              <div className="w-full sm:w-36 sm:shrink-0">
                <CommonInput
                  type="number"
                  min={0}
                  max={10000}
                  aria-label="Max referrals per user"
                  value={settings.maxReferralsPerUser}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      maxReferralsPerUser: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>
            </div>
          </section>

          {/* Milestones */}
          <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 px-4 py-3 border-b border-slate-100 bg-slate-50/60">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Milestone bonuses</h3>
                <p className="text-xs text-slate-500">
                  Extra free days when a user reaches a referral count.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSettings((s) => ({
                    ...s,
                    milestones: [...s.milestones, { referrals: 5, bonusDays: 30 }],
                  }))
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            {settings.milestones.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-slate-400">
                No milestones yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {settings.milestones.map((m, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-sm text-slate-700"
                  >
                    <span>At</span>
                    <div className="w-32">
                      <CommonInput
                        type="number"
                        min={1}
                        aria-label="Referrals required"
                        value={m.referrals}
                        rightElement={<span className="text-xs text-slate-400">refs</span>}
                        onChange={(e) =>
                          setSettings((st) => ({
                            ...st,
                            milestones: st.milestones.map((x, j) =>
                              j === i
                                ? { ...x, referrals: Number(e.target.value) || 0 }
                                : x,
                            ),
                          }))
                        }
                      />
                    </div>
                    <span>Give Extra</span>
                    <div className="w-32">
                      <CommonInput
                        type="number"
                        min={1}
                        aria-label="Bonus days"
                        value={m.bonusDays}
                        rightElement={<span className="text-xs text-slate-400">Days</span>}
                        onChange={(e) =>
                          setSettings((st) => ({
                            ...st,
                            milestones: st.milestones.map((x, j) =>
                              j === i
                                ? { ...x, bonusDays: Number(e.target.value) || 0 }
                                : x,
                            ),
                          }))
                        }
                      />
                    </div>
                    <button
                      type="button"
                      aria-label="Remove milestone"
                      onClick={() =>
                        setSettings((st) => ({
                          ...st,
                          milestones: st.milestones.filter((_, j) => j !== i),
                        }))
                      }
                      className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </form>
      </CommonModal>

      {/* Update Referral Status Modal */}
      <CommonModal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Update Referral Status"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <CommonFormField label="Reward Status">
            <CommonSelect
              value={nextStatus}
              onChange={(e) =>
                setNextStatus(e.target.value as typeof nextStatus)
              }
            >
              <option value="rewarded">Rewarded (grant reward now)</option>
              <option value="pending">Awaiting purchase</option>
              <option value="rejected">Rejected</option>
            </CommonSelect>
          </CommonFormField>

          <CommonFormField label="Admin Note (Optional)">
            <CommonInput
              type="text"
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Verified referral manually"
            />
          </CommonFormField>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditTarget(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updatingStatus}
              className="rounded-lg ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {updatingStatus ? 'Updating...' : 'Save Status'}
            </button>
          </div>
        </form>
      </CommonModal>
    </div>
  );
}
