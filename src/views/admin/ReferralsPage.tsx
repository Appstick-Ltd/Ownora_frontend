'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Award,
  CheckCircle2,
  Clock,
  Gift,
  RefreshCw,
  Search,
  Settings,
  Sliders,
} from 'lucide-react';
import {
  CommonCheckbox,
  CommonFormField,
  CommonInput,
  CommonModal,
  CommonSelect,
  CommonTable,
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
    rewardProDaysPerReferral: 7,
    refereeBonusDays: 3,
    maxReferralsPerUser: 50,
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

  const plansQuery = useQuery({
    queryKey: queryKeys.plans({ limit: 50 }),
    queryFn: () => adminApi.listSubscriptionPlans({ limit: 50 }),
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
      payload: { status: 'pending' | 'rewarded' | 'rejected'; adminNote?: string };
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
  const plans = plansQuery.data?.items ?? [];
  const loading = referralsQuery.isPending || referralsQuery.isFetching;
  const savingSettings = saveSettingsMutation.isPending;
  const updatingStatus = updateStatusMutation.isPending;

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    saveSettingsMutation.mutate(settings);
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
        <div>
          <p className="font-semibold text-slate-900">{item.referrerName}</p>
          <p className="text-xs text-slate-500">{item.referrerEmail || '—'}</p>
        </div>
      ),
    },
    {
      key: 'referee',
      header: 'Invited User',
      render: (item) => (
        <div>
          <p className="font-medium text-slate-800">{item.refereeName}</p>
          <p className="text-xs text-slate-500">{item.refereeEmail || '—'}</p>
        </div>
      ),
    },
    {
      key: 'code',
      header: 'Code',
      render: (item) => (
        <code className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {item.referralCode || '—'}
        </code>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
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
            onClick={() => void referralsQuery.refetch()}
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
        <div className="flex-1 min-w-56">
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
        </div>

        <div className="w-44">
          <CommonSelect
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="rewarded">Rewarded</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </CommonSelect>
        </div>
      </div>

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
        title="Referral Reward Rules"
        subtitle="Configure Pro bonus days granted per verified referral"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="rounded-xl border border-slate-200 p-3.5">
            <CommonCheckbox
              label="Enable Referral Program"
              checked={settings.isEnabled}
              onChange={(e) =>
                setSettings((s) => ({ ...s, isEnabled: e.target.checked }))
              }
            />
          </div>

          <CommonFormField label="Reward Plan Slug">
            <CommonSelect
              value={settings.rewardPlanSlug}
              onChange={(e) =>
                setSettings((s) => ({ ...s, rewardPlanSlug: e.target.value }))
              }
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
            </CommonSelect>
          </CommonFormField>

          <div className="grid grid-cols-2 gap-3">
            <CommonFormField label="Referrer Reward (Days)">
              <CommonInput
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
              />
            </CommonFormField>

            <CommonFormField label="Invited Bonus (Days)">
              <CommonInput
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
              />
            </CommonFormField>
          </div>

          <CommonFormField label="Max Referrals Per User (0 = Unlimited)">
            <CommonInput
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
            />
          </CommonFormField>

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
              <option value="rewarded">Rewarded</option>
              <option value="pending">Pending</option>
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
      </CommonModal>
    </div>
  );
}
