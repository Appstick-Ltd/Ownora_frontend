'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Crown,
  Eye,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  CommonCheckbox,
  CommonFormField,
  CommonInput,
  CommonModal,
  CommonSelect,
  CommonTable,
  TableToolbar,
  type CommonTableColumn,
} from '../../components/common';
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
  AdminAssignSubscriptionPayload,
  AdminUserDetails,
  AdminUserItem,
} from '../../lib/types';

export function UsersPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);

  // Query filters matching GET /api/admin/users
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [planFilter, setPlanFilter] = useState('');

  // Details drawer
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [fallbackUser, setFallbackUser] = useState<AdminUserItem | null>(null);

  // Assign subscription modal
  const [assignTarget, setAssignTarget] = useState<AdminUserItem | null>(null);
  const [assignPlanId, setAssignPlanId] = useState('');
  const [assignStatus, setAssignStatus] =
    useState<AdminAssignSubscriptionPayload['status']>('active');
  const [assignDurationDays, setAssignDurationDays] = useState('');
  const [assignIsTrial, setAssignIsTrial] = useState(false);
  const [assignAutoRenew, setAssignAutoRenew] = useState(false);
  const [assignNote, setAssignNote] = useState('');

  // Suspend/activate & Delete confirm modals
  const [statusConfirmTarget, setStatusConfirmTarget] =
    useState<AdminUserItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserItem | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(id);
  }, [searchInput]);

  const plansQuery = useQuery({
    queryKey: queryKeys.plans({ page: 1, limit: 50 }),
    queryFn: () => adminApi.listSubscriptionPlans({ page: 1, limit: 50 }),
  });

  const userQueryParams = {
    page,
    limit,
    search,
    role: roleFilter,
    isActive: activeFilter,
    isEmailVerified: verifiedFilter,
    plan: planFilter,
  };

  const usersQuery = useQuery({
    queryKey: queryKeys.users(userQueryParams),
    queryFn: () => adminApi.listUsers(userQueryParams),
  });

  const detailsQuery = useQuery({
    queryKey: queryKeys.userDetails(selectedUserId ?? ''),
    queryFn: () => adminApi.getUserDetails(selectedUserId!),
    enabled: Boolean(detailsOpen && selectedUserId),
  });

  useEffect(() => {
    if (detailsQuery.error) {
      toast.error(
        detailsQuery.error instanceof ApiError
          ? detailsQuery.error.message
          : 'Failed to load user details.',
      );
    }
  }, [detailsQuery.error, toast]);

  const assignMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AdminAssignSubscriptionPayload;
    }) => adminApi.assignUserSubscription(id, payload),
    onSuccess: async (msg) => {
      toast.success(msg);
      setAssignTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'subscriptions'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError
          ? err.message
          : 'Failed to assign user subscription.',
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.updateUserStatus(id, isActive),
    onSuccess: async (msg) => {
      toast.success(msg);
      setStatusConfirmTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError
          ? err.message
          : 'Failed to update user status.',
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: async (msg, deletedId) => {
      toast.success(msg);
      if (detailsOpen && selectedUserId === deletedId) {
        setDetailsOpen(false);
      }
      setDeleteTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to delete user.',
      );
    },
  });

  const plans = plansQuery.data?.items ?? [];
  const users = usersQuery.data?.items ?? [];
  const totalPages = usersQuery.data?.totalPages ?? 1;
  const total = usersQuery.data?.total ?? 0;
  const loading = usersQuery.isPending || usersQuery.isFetching;
  const error = usersQuery.error
    ? usersQuery.error instanceof ApiError
      ? usersQuery.error.message
      : 'Failed to load users list.'
    : null;
  const detailsLoading = detailsQuery.isPending || detailsQuery.isFetching;
  const selectedUserDetails: AdminUserDetails | null =
    detailsQuery.data ??
    (fallbackUser
      ? {
          ...fallbackUser,
          totalPurchasesAmount: 0,
          warrantiesActive: 0,
          warrantiesExpiringSoon: 0,
          warrantiesExpired: 0,
          subscriptionHistory: [],
        }
      : null);
  const mutating =
    assignMutation.isPending ||
    statusMutation.isPending ||
    deleteMutation.isPending;

  const openDetails = (user: AdminUserItem) => {
    setFallbackUser(user);
    setSelectedUserId(user.id);
    setDetailsOpen(true);
  };

  const openAssignModal = (user: AdminUserItem) => {
    setAssignTarget(user);
    const defaultSlug =
      user.subscription?.planSlug ||
      plans[0]?.slug ||
      plans[0]?.id ||
      'premium-monthly';
    setAssignPlanId(defaultSlug);
    setAssignStatus('active');
    setAssignDurationDays('');
    setAssignIsTrial(false);
    setAssignAutoRenew(false);
    setAssignNote('Granted complimentary pro access');
  };

  const handleAssignSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!assignTarget || !assignPlanId.trim()) return;
    const parsedDays = assignDurationDays.trim()
      ? Number(assignDurationDays.trim())
      : undefined;
    assignMutation.mutate({
      id: assignTarget.id,
      payload: {
        planId: assignPlanId.trim(),
        status: assignStatus,
        durationDays:
          parsedDays && !Number.isNaN(parsedDays) ? parsedDays : undefined,
        isTrial: assignIsTrial,
        autoRenew: assignAutoRenew,
        note: assignNote.trim() || undefined,
      },
    });
  };

  const columns: CommonTableColumn<AdminUserItem>[] = [
    {
      key: 'user',
      header: 'User',
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden">
            {u.avatar ? (
              <img
                src={u.avatar}
                alt={u.name}
                className="h-full w-full object-cover"
              />
            ) : (
              u.name.charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 truncate max-w-[180px]">
              {u.name}
            </p>
            <p className="text-xs text-slate-500 truncate max-w-[200px]">
              {u.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role / Verification',
      render: (u) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge
            label={u.role === 'admin' ? 'Admin' : 'User'}
            tone={u.role === 'admin' ? 'purple' : 'slate'}
          />
          {u.isEmailVerified ? (
            <span
              title="Email verified"
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          ) : (
            <span className="text-xs text-amber-600 font-medium">
              Unverified
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'activity',
      header: 'Activity',
      render: (u) => (
        <div className="text-xs text-slate-600">
          <p className="font-medium text-slate-800">
            {u.purchasesCount} purchases &bull; {u.assetsCount} assets
          </p>
          <p className="text-slate-500">
            Value: {formatMoney(u.totalAssetsValue, u.currency)}
          </p>
        </div>
      ),
    },
    {
      key: 'subscription',
      header: 'Subscription',
      render: (u) =>
        u.subscription ? (
          <StatusBadge
            label={`${u.subscription.planName || 'Pro'} • ${u.subscription.status}`}
            tone={toneForSubscriptionStatus(u.subscription.status)}
          />
        ) : (
          <StatusBadge label="Free" tone="slate" />
        ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <StatusBadge
          label={u.isActive ? 'Active' : 'Suspended'}
          tone={u.isActive ? 'emerald' : 'red'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (u) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openDetails(u)}
            title="Inspect user details"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openAssignModal(u)}
            title="Assign subscription plan"
            className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50 cursor-pointer"
          >
            <Crown className="h-4 w-4" />
          </button>
          {u.role !== 'admin' ? (
            <>
              <button
                type="button"
                onClick={() => setStatusConfirmTarget(u)}
                title={u.isActive ? 'Suspend account' : 'Activate account'}
                className={`rounded-lg p-1.5 cursor-pointer ${
                  u.isActive
                    ? 'text-amber-600 hover:bg-amber-50'
                    : 'text-emerald-600 hover:bg-emerald-50'
                }`}
              >
                {u.isActive ? (
                  <UserX className="h-4 w-4" />
                ) : (
                  <UserCheck className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(u)}
                title="Delete user permanently"
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
          Users &amp; Accounts
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Inspect user portfolios, suspend/activate accounts, or grant Pro plans ({total} users).
        </p>
      </div>

      <TableToolbar
        search={
          <CommonInput
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        }
      >
        <div className="w-full sm:w-32">
          <CommonSelect
            value={roleFilter}
            onChange={(e) => {
              setPage(1);
              setRoleFilter(e.target.value);
            }}
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </CommonSelect>
        </div>

        <div className="w-full sm:w-32">
          <CommonSelect
            value={activeFilter}
            onChange={(e) => {
              setPage(1);
              setActiveFilter(e.target.value);
            }}
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Suspended</option>
          </CommonSelect>
        </div>

        <div className="w-full sm:w-40">
          <CommonSelect
            value={verifiedFilter}
            onChange={(e) => {
              setPage(1);
              setVerifiedFilter(e.target.value);
            }}
          >
            <option value="">All Verification</option>
            <option value="true">Email Verified</option>
            <option value="false">Unverified</option>
          </CommonSelect>
        </div>

        <div className="w-full sm:w-32">
          <CommonSelect
            value={planFilter}
            onChange={(e) => {
              setPage(1);
              setPlanFilter(e.target.value);
            }}
          >
            <option value="">All Plans</option>
            <option value="free">Free</option>
            {plans.map((p) => (
              <option key={p.id} value={p.slug || p.id}>
                {p.name}
              </option>
            ))}
          </CommonSelect>
        </div>

        <button
          type="button"
          onClick={() => void usersQuery.refetch()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </TableToolbar>

      {/* Common Table with Pagination */}
      <CommonTable
        columns={columns}
        data={users}
        rowKey={(u) => u.id}
        loading={loading}
        error={error}
        emptyTitle="No users found"
        emptyDescription="No accounts match your current search or filter criteria."
        pagination={{
          page,
          totalPages,
          total,
          limit,
          onPageChange: setPage,
          onLimitChange: (next) => {
            setPage(1);
            setLimit(next);
          },
        }}
      />

      {/* User Details Drawer */}
      <CommonModal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title={selectedUserDetails?.name || 'User Details'}
        subtitle={selectedUserDetails?.email}
        drawer
        maxWidth="max-w-xl"
      >
        {selectedUserDetails ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 border border-slate-200/80 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={selectedUserDetails.isActive ? 'Active' : 'Suspended'}
                  tone={selectedUserDetails.isActive ? 'emerald' : 'red'}
                />
                <StatusBadge
                  label={
                    selectedUserDetails.isEmailVerified
                      ? 'Verified Email'
                      : 'Unverified'
                  }
                  tone={selectedUserDetails.isEmailVerified ? 'blue' : 'amber'}
                />
                <StatusBadge
                  label={`Currency: ${selectedUserDetails.currency}`}
                  tone="slate"
                />
              </div>

              <button
                type="button"
                onClick={() => openAssignModal(selectedUserDetails)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                <Crown className="h-3.5 w-3.5" />
                Assign Plan
              </button>
            </div>

            {detailsLoading ? (
              <p className="text-xs text-slate-500">Loading detailed stats...</p>
            ) : null}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 p-3.5">
                <p className="text-xs text-slate-500">Purchases</p>
                <p className="text-lg font-bold text-slate-900 mt-1">
                  {selectedUserDetails.purchasesCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-3.5">
                <p className="text-xs text-slate-500">Assets Tracked</p>
                <p className="text-lg font-bold text-slate-900 mt-1">
                  {selectedUserDetails.assetsCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-3.5 col-span-2 sm:col-span-1">
                <p className="text-xs text-slate-500">Assets Value</p>
                <p className="text-lg font-bold text-blue-600 mt-1">
                  {formatMoney(
                    selectedUserDetails.totalAssetsValue,
                    selectedUserDetails.currency,
                  )}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Warranty Summary
              </h3>
              <div className="flex flex-wrap gap-4 text-sm">
                <span>
                  Active:{' '}
                  <strong className="text-emerald-700">
                    {selectedUserDetails.warrantiesActive}
                  </strong>
                </span>
                <span>
                  Expiring Soon:{' '}
                  <strong className="text-amber-600">
                    {selectedUserDetails.warrantiesExpiringSoon}
                  </strong>
                </span>
                <span>
                  Expired:{' '}
                  <strong className="text-red-600">
                    {selectedUserDetails.warrantiesExpired}
                  </strong>
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Subscription &amp; Trial History
              </h3>
              {selectedUserDetails.subscriptionHistory.length === 0 ? (
                <p className="text-sm text-slate-500 rounded-xl bg-slate-50 p-4 border border-slate-100">
                  No subscription or trial transactions recorded for this user.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {selectedUserDetails.subscriptionHistory.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 p-3.5 text-sm flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <StatusBadge
                            label={formatEventLabel(item.event)}
                            tone={toneForSubscriptionStatus(item.event)}
                          />
                          <span className="font-semibold text-slate-900">
                            {item.planName}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {formatDate(item.createdAt, true)}
                          {item.note ? ` • ${item.note}` : ''}
                        </p>
                      </div>
                      <StatusBadge
                        label={item.isTrial ? 'Free Trial' : 'Subscribed'}
                        tone={item.isTrial ? 'blue' : 'emerald'}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </CommonModal>

      {/* Assign Subscription Common Modal */}
      <CommonModal
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title="Assign / Update Subscription"
        subtitle={
          assignTarget ? `${assignTarget.name} (${assignTarget.email})` : ''
        }
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <CommonFormField label="Target Plan ID or Slug" required>
            {plans.length > 0 ? (
              <CommonSelect
                value={assignPlanId}
                onChange={(e) => setAssignPlanId(e.target.value)}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.slug || p.id}>
                    {p.name} ({p.slug || p.id}) —{' '}
                    {formatMoney(p.price, p.currency)}/{p.billingCycle}
                  </option>
                ))}
              </CommonSelect>
            ) : (
              <CommonInput
                type="text"
                required
                value={assignPlanId}
                onChange={(e) => setAssignPlanId(e.target.value)}
                placeholder="premium-monthly"
              />
            )}
          </CommonFormField>

          <div className="grid grid-cols-2 gap-3">
            <CommonFormField label="Status">
              <CommonSelect
                value={assignStatus}
                onChange={(e) =>
                  setAssignStatus(
                    e.target.value as AdminAssignSubscriptionPayload['status'],
                  )
                }
              >
                <option value="active">active</option>
                <option value="trialing">trialing</option>
                <option value="cancelled">cancelled</option>
                <option value="expired">expired</option>
              </CommonSelect>
            </CommonFormField>

            <CommonFormField label="Duration Override (Days)">
              <CommonInput
                type="number"
                min={0}
                value={assignDurationDays}
                onChange={(e) => setAssignDurationDays(e.target.value)}
                placeholder="Default from plan"
              />
            </CommonFormField>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <CommonCheckbox
              label="Mark as Trial (isTrial)"
              checked={assignIsTrial}
              onChange={(e) => setAssignIsTrial(e.target.checked)}
            />
            <CommonCheckbox
              label="Auto Renew (autoRenew)"
              checked={assignAutoRenew}
              onChange={(e) => setAssignAutoRenew(e.target.checked)}
            />
          </div>

          <CommonFormField label="Admin Note (Optional)">
            <CommonInput
              type="text"
              value={assignNote}
              onChange={(e) => setAssignNote(e.target.value)}
              placeholder="Granted complimentary pro access"
            />
          </CommonFormField>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setAssignTarget(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutating}
              className="rounded-xl ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {mutating ? 'Saving...' : 'Save Subscription'}
            </button>
          </div>
        </form>
      </CommonModal>

      {/* Activate / Suspend Confirm Modal */}
      <CommonModal
        open={Boolean(statusConfirmTarget)}
        onClose={() => setStatusConfirmTarget(null)}
        title={
          statusConfirmTarget?.isActive
            ? 'Suspend User Account?'
            : 'Activate User Account?'
        }
        maxWidth="max-w-md"
      >
        {statusConfirmTarget ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-900">
              <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p>
                {statusConfirmTarget.isActive
                  ? `Suspending ${statusConfirmTarget.name} (${statusConfirmTarget.email}) prevents them from accessing their account until reactivated.`
                  : `Reactivating ${statusConfirmTarget.name} (${statusConfirmTarget.email}) restores full login and app access.`}
              </p>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setStatusConfirmTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={mutating}
                onClick={() =>
                  statusMutation.mutate({
                    id: statusConfirmTarget.id,
                    isActive: !statusConfirmTarget.isActive,
                  })
                }
                className={`rounded-xl px-4 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60 ${
                  statusConfirmTarget.isActive
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {mutating
                  ? 'Updating...'
                  : statusConfirmTarget.isActive
                    ? 'Suspend User'
                    : 'Activate User'}
              </button>
            </div>
          </div>
        ) : null}
      </CommonModal>

      {/* Delete User Confirm Modal */}
      <CommonModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Permanently Delete User?"
        maxWidth="max-w-md"
      >
        {deleteTarget ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-900">
              <ShieldAlert className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <p>
                This will permanently remove{' '}
                <strong>{deleteTarget.name}</strong> ({deleteTarget.email}) along
                with all purchases, assets, warranties, and notifications. This
                action cannot be undone.
              </p>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={mutating}
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                className="rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {mutating ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        ) : null}
      </CommonModal>
    </div>
  );
}
