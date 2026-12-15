'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Crown,
  Eye,
  Pencil,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  PageHeader,
  TableImage,
  UserLink,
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
  toneForSubscriptionStatus,
} from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatMoney } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
import type {
  AdminAssignSubscriptionPayload,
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
  const [activeFilter, setActiveFilter] = useState('');
  const [planFilter, setPlanFilter] = useState('');

  // Edit user modal
  const [editTarget, setEditTarget] = useState<AdminUserItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');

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
    role: 'user',
    isActive: activeFilter,
    plan: planFilter,
  };

  const usersQuery = useQuery({
    queryKey: queryKeys.users(userQueryParams),
    queryFn: () => adminApi.listUsers(userQueryParams),
  });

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

  const editMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { name?: string; email?: string };
    }) => adminApi.updateUser(id, payload),
    onSuccess: async (msg) => {
      toast.success(msg);
      setEditTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to update user.',
      );
    },
  });

  const openEditModal = (user: AdminUserItem) => {
    setEditTarget(user);
    setEditName(user.name);
    setEditEmail(user.email);
  };

  const handleEditSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    const name = editName.trim();
    const email = editEmail.trim().toLowerCase();
    if (name.length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error('Enter a valid email address.');
      return;
    }
    editMutation.mutate({
      id: editTarget.id,
      payload: {
        ...(name !== editTarget.name && { name }),
        ...(email !== editTarget.email && { email }),
      },
    });
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: async (msg) => {
      toast.success(msg);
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
  const mutating =
    assignMutation.isPending ||
    statusMutation.isPending ||
    editMutation.isPending ||
    deleteMutation.isPending;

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
          <TableImage
            src={u.avatar}
            alt={u.name}
            sizeClass="h-9 w-9"
            rounded="full"
            fallback={u.name.charAt(0).toUpperCase()}
          />
          <div className="min-w-0">
            <UserLink
              userId={u.id}
              name={u.name}
              className="block font-semibold text-slate-900 truncate max-w-[180px]"
            />
            <p className="text-xs text-slate-500 truncate max-w-[200px]">
              {u.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'verification',
      header: 'Email',
      render: (u) =>
        u.isEmailVerified ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Verified
          </span>
        ) : (
          <span className="text-xs text-amber-600 font-medium">Unverified</span>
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
          <Link
            href={`/admin/users/${u.id}`}
            title="View user profile"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <Eye className="h-4 w-4" />
          </Link>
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
                onClick={() => openEditModal(u)}
                title="Edit user"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <Pencil className="h-4 w-4" />
              </button>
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
      <PageHeader
        title="Users &amp; Accounts"
        subtitle={<>Click a user to open their full profile, suspend/activate accounts, or grant Pro plans ({total} users).</>}
      />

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
        <div className="w-full sm:w-auto sm:min-w-[9rem] sm:max-w-[18rem]">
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

        <div className="w-full sm:w-auto sm:min-w-[9rem] sm:max-w-[18rem]">
          <CommonSelect
            value={planFilter}
            onChange={(e) => {
              setPage(1);
              setPlanFilter(e.target.value);
            }}
          >
            <option value="">All Plans</option>
            <option value="free">Free</option>
            <option value="paid">Paid (any plan)</option>
            {plans
              .filter((p) => p.slug !== 'free')
              .map((p) => (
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
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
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
          <CommonFormField label="Plan" required>
            {plans.length > 0 ? (
              <CommonSelect
                value={assignPlanId}
                onChange={(e) => setAssignPlanId(e.target.value)}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.slug || p.id}>
                    {p.name} — {formatMoney(p.price, p.currency)} / {p.billingCycle}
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
                <option value="active">Active</option>
                <option value="trialing">Trialing</option>
                <option value="cancelled">Cancelled</option>
                <option value="expired">Expired</option>
              </CommonSelect>
            </CommonFormField>

            <CommonFormField label="Duration (days)">
              <CommonInput
                type="number"
                min={0}
                value={assignDurationDays}
                onChange={(e) => setAssignDurationDays(e.target.value)}
                placeholder="Plan default"
              />
            </CommonFormField>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 rounded-lg bg-slate-50/70 border border-slate-100 px-3.5 py-3">
            <CommonCheckbox
              label="Mark as trial"
              checked={assignIsTrial}
              onChange={(e) => setAssignIsTrial(e.target.checked)}
            />
            <CommonCheckbox
              label="Auto-renew"
              checked={assignAutoRenew}
              onChange={(e) => setAssignAutoRenew(e.target.checked)}
            />
          </div>

          <CommonFormField label="Note (optional)">
            <CommonInput
              type="text"
              value={assignNote}
              onChange={(e) => setAssignNote(e.target.value)}
              placeholder="e.g. Complimentary Pro access"
            />
          </CommonFormField>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setAssignTarget(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutating}
              className="rounded-lg ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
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
            <div className="flex items-start gap-3 rounded-lg bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-900">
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
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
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
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60 ${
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

      {/* Edit User Modal */}
      <CommonModal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit User"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <CommonFormField label="Name">
            <CommonInput
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              maxLength={100}
            />
          </CommonFormField>
          <CommonFormField label="Email">
            <CommonInput
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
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
              disabled={editMutation.isPending}
              className="rounded-lg ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {editMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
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
            <div className="flex items-start gap-3 rounded-lg bg-red-50 border border-red-200 p-3.5 text-sm text-red-900">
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
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={mutating}
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                className="rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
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
