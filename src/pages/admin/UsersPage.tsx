import { useCallback, useEffect, useState, type FormEvent } from 'react';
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
import { Modal } from '../../components/Modal';
import {
  StatusBadge,
  formatEventLabel,
  toneForSubscriptionStatus,
} from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate, formatMoney } from '../../lib/format';
import type {
  AdminAssignSubscriptionPayload,
  AdminUserDetails,
  AdminUserItem,
  SubscriptionPlanItem,
} from '../../lib/types';

export function UsersPage() {
  const toast = useToast();

  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlanItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Query filters matching GET /api/admin/users
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [planFilter, setPlanFilter] = useState('');

  // Details drawer
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [selectedUserDetails, setSelectedUserDetails] =
    useState<AdminUserDetails | null>(null);

  // Assign subscription modal
  const [assignTarget, setAssignTarget] = useState<AdminUserItem | null>(null);
  const [assignPlanId, setAssignPlanId] = useState('');
  const [assignStatus, setAssignStatus] =
    useState<AdminAssignSubscriptionPayload['status']>('active');
  const [assignDurationDays, setAssignDurationDays] = useState('');
  const [assignIsTrial, setAssignIsTrial] = useState(false);
  const [assignAutoRenew, setAssignAutoRenew] = useState(false);
  const [assignNote, setAssignNote] = useState('');
  const [mutating, setMutating] = useState(false);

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

  useEffect(() => {
    adminApi
      .listSubscriptionPlans({ page: 1, limit: 50 })
      .then((res) => setPlans(res.items))
      .catch(() => {
        // Ignore silent catalog fetch error; manual slug input remains available.
      });
  }, []);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.listUsers({
        page,
        limit: 12,
        search,
        role: roleFilter,
        isActive: activeFilter,
        isEmailVerified: verifiedFilter,
        plan: planFilter,
      });
      setUsers(res.items);
      setTotalPages(res.totalPages);
      setTotal(res.total);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load users list.',
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, activeFilter, verifiedFilter, planFilter]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const openDetails = async (user: AdminUserItem) => {
    setDetailsOpen(true);
    setDetailsLoading(true);
    setSelectedUserDetails({
      ...user,
      totalPurchasesAmount: 0,
      warrantiesActive: 0,
      warrantiesExpiringSoon: 0,
      warrantiesExpired: 0,
      subscriptionHistory: [],
    });
    try {
      const details = await adminApi.getUserDetails(user.id);
      setSelectedUserDetails(details);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to load user details.',
      );
    } finally {
      setDetailsLoading(false);
    }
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

  const handleAssignSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignTarget || !assignPlanId.trim()) return;

    setMutating(true);
    try {
      const parsedDays = assignDurationDays.trim()
        ? Number(assignDurationDays.trim())
        : undefined;
      const msg = await adminApi.assignUserSubscription(assignTarget.id, {
        planId: assignPlanId.trim(),
        status: assignStatus,
        durationDays:
          parsedDays && !Number.isNaN(parsedDays) ? parsedDays : undefined,
        isTrial: assignIsTrial,
        autoRenew: assignAutoRenew,
        note: assignNote.trim() || undefined,
      });
      toast.success(msg);
      setAssignTarget(null);
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : 'Failed to assign user subscription.',
      );
    } finally {
      setMutating(false);
    }
  };

  const handleConfirmToggleStatus = async () => {
    if (!statusConfirmTarget) return;
    setMutating(true);
    try {
      const nextActive = !statusConfirmTarget.isActive;
      const msg = await adminApi.updateUserStatus(
        statusConfirmTarget.id,
        nextActive,
      );
      toast.success(msg);
      setStatusConfirmTarget(null);
      await loadUsers();
      if (
        detailsOpen &&
        selectedUserDetails?.id === statusConfirmTarget.id
      ) {
        await openDetails(statusConfirmTarget);
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : 'Failed to update user status.',
      );
    } finally {
      setMutating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setMutating(true);
    try {
      const msg = await adminApi.deleteUser(deleteTarget.id);
      toast.success(msg);
      if (detailsOpen && selectedUserDetails?.id === deleteTarget.id) {
        setDetailsOpen(false);
      }
      setDeleteTarget(null);
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to delete user.',
      );
    } finally {
      setMutating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Users &amp; Accounts
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Inspect user portfolios, suspend/activate accounts, or grant Pro plans ({total} users).
          </p>
        </div>
        <button
          type="button"
          onClick={loadUsers}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => {
            setPage(1);
            setRoleFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <select
          value={activeFilter}
          onChange={(e) => {
            setPage(1);
            setActiveFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Suspended</option>
        </select>

        <select
          value={verifiedFilter}
          onChange={(e) => {
            setPage(1);
            setVerifiedFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">All Verification</option>
          <option value="true">Email Verified</option>
          <option value="false">Unverified</option>
        </select>

        <select
          value={planFilter}
          onChange={(e) => {
            setPage(1);
            setPlanFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">All Plans</option>
          <option value="free">Free</option>
          {plans.map((p) => (
            <option key={p.id} value={p.slug || p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        {error ? (
          <div className="p-8 text-center text-sm text-red-600 font-medium">
            {error}
          </div>
        ) : loading && users.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No users match your selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Role / Verification</th>
                  <th className="py-3.5 px-4">Activity</th>
                  <th className="py-3.5 px-4">Subscription</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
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
                    </td>

                    <td className="py-3.5 px-4">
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
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">
                        {u.purchasesCount} purchases • {u.assetsCount} assets
                      </p>
                      <p className="text-slate-500">
                        Value: {formatMoney(u.totalAssetsValue, u.currency)}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      {u.subscription ? (
                        <div className="space-y-1">
                          <StatusBadge
                            label={`${u.subscription.planName || 'Pro'} • ${u.subscription.status}`}
                            tone={toneForSubscriptionStatus(
                              u.subscription.status,
                            )}
                          />
                        </div>
                      ) : (
                        <StatusBadge label="Free" tone="slate" />
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge
                        label={u.isActive ? 'Active' : 'Suspended'}
                        tone={u.isActive ? 'emerald' : 'red'}
                      />
                    </td>

                    <td className="py-3.5 px-5 text-right">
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 ? (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total}{' '}
              total)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* User Details Drawer */}
      <Modal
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
                      <span className="font-bold text-slate-900">
                        {item.isTrial && item.amount <= 0
                          ? 'Free Trial'
                          : formatMoney(item.amount, item.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Assign Subscription Modal */}
      <Modal
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title="Assign / Update Subscription"
        subtitle={assignTarget ? `${assignTarget.name} (${assignTarget.email})` : ''}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target Plan ID or Slug
            </label>
            {plans.length > 0 ? (
              <select
                value={assignPlanId}
                onChange={(e) => setAssignPlanId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.slug || p.id}>
                    {p.name} ({p.slug || p.id}) — {formatMoney(p.price, p.currency)}/
                    {p.billingCycle}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                required
                value={assignPlanId}
                onChange={(e) => setAssignPlanId(e.target.value)}
                placeholder="premium-monthly"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status
              </label>
              <select
                value={assignStatus}
                onChange={(e) =>
                  setAssignStatus(
                    e.target.value as AdminAssignSubscriptionPayload['status'],
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="active">active</option>
                <option value="trialing">trialing</option>
                <option value="cancelled">cancelled</option>
                <option value="expired">expired</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration Override (Days)
              </label>
              <input
                type="number"
                min={0}
                value={assignDurationDays}
                onChange={(e) => setAssignDurationDays(e.target.value)}
                placeholder="Default from plan"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={assignIsTrial}
                onChange={(e) => setAssignIsTrial(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Mark as Trial (`isTrial`)
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={assignAutoRenew}
                onChange={(e) => setAssignAutoRenew(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Auto Renew (`autoRenew`)
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Admin Note (Optional)
            </label>
            <input
              type="text"
              value={assignNote}
              onChange={(e) => setAssignNote(e.target.value)}
              placeholder="Granted complimentary pro access"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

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
      </Modal>

      {/* Activate / Suspend Confirm Modal */}
      <Modal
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
                onClick={handleConfirmToggleStatus}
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
      </Modal>

      {/* Delete User Confirm Modal */}
      <Modal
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
                onClick={handleConfirmDelete}
                className="rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {mutating ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
