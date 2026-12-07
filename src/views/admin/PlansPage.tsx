'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Crown,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  CommonCheckbox,
  CommonFormField,
  CommonInput,
  CommonModal,
  CommonSelect,
  CommonTable,
  CommonTextarea,
  type CommonTableColumn,
} from '../../components/common';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatMoney } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
import type {
  BillingCycle,
  SubscriptionPlanItem,
  UpsertSubscriptionPlanPayload,
} from '../../lib/types';

const DEFAULT_DAYS_BY_CYCLE: Record<BillingCycle, number> = {
  free: 0,
  monthly: 30,
  yearly: 365,
  lifetime: 0,
};

export function PlansPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Query filters matching GET /api/admin/subscription-plans
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [cycleFilter, setCycleFilter] = useState('');

  // Modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SubscriptionPlanItem | null>(
    null,
  );

  // Form fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('5.99');
  const [currency, setCurrency] = useState('USD');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [durationDays, setDurationDays] = useState('30');
  const [trialDays, setTrialDays] = useState('7');
  const [unlimitedAssets, setUnlimitedAssets] = useState(true);
  const [maxAssets, setMaxAssets] = useState('50');
  const [features, setFeatures] = useState<string[]>([
    'Track unlimited assets',
    'Priority receipt storage',
  ]);
  const [featureInput, setFeatureInput] = useState('');
  const [isPopular, setIsPopular] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState('1');

  useEffect(() => {
    const id = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(id);
  }, [searchInput]);

  const queryParams = {
    page,
    limit,
    search,
    isActive: activeFilter,
    billingCycle: cycleFilter,
  };

  const plansQuery = useQuery({
    queryKey: queryKeys.plans(queryParams),
    queryFn: () => adminApi.listSubscriptionPlans(queryParams),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: UpsertSubscriptionPlanPayload) =>
      editingId
        ? adminApi.updateSubscriptionPlan(editingId, payload)
        : adminApi.createSubscriptionPlan(payload),
    onSuccess: async (msg) => {
      toast.success(msg);
      setEditorOpen(false);
      setPage(1);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'plans'] });
      await queryClient.invalidateQueries({ queryKey: queryKeys.publicPlans });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save plan.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteSubscriptionPlan(id),
    onSuccess: async (msg) => {
      toast.success(msg);
      setDeleteTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'plans'] });
      await queryClient.invalidateQueries({ queryKey: queryKeys.publicPlans });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to delete plan.',
      );
    },
  });

  const plans = plansQuery.data?.items ?? [];
  const totalPages = plansQuery.data?.totalPages ?? 1;
  const total = plansQuery.data?.total ?? 0;
  const loading = plansQuery.isPending || plansQuery.isFetching;
  const saving = saveMutation.isPending || deleteMutation.isPending;
  const error = plansQuery.error
    ? plansQuery.error instanceof ApiError
      ? plansQuery.error.message
      : 'Failed to load subscription plans.'
    : null;

  const openCreateModal = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setPrice('5.99');
    setCurrency('USD');
    setBillingCycle('monthly');
    setDurationDays('30');
    setTrialDays('7');
    setUnlimitedAssets(true);
    setMaxAssets('50');
    setFeatures([
      'Track unlimited assets',
      'Warranty expiry reminders',
      'Cloud PDF & receipt storage',
    ]);
    setFeatureInput('');
    setIsPopular(false);
    setIsActive(true);
    setSortOrder(String(total + 1));
    setEditorOpen(true);
  };

  const applyPlanToForm = (p: SubscriptionPlanItem) => {
    setName(p.name);
    setSlug(p.slug);
    setDescription(p.description);
    setPrice(String(p.price));
    setCurrency(p.currency || 'USD');
    const validCycle: BillingCycle = ['free', 'monthly', 'yearly', 'lifetime'].includes(
      p.billingCycle,
    )
      ? (p.billingCycle as BillingCycle)
      : 'monthly';
    setBillingCycle(validCycle);
    setDurationDays(String(p.durationDays));
    setTrialDays(String(p.trialDays));
    setUnlimitedAssets(p.maxAssets === null);
    setMaxAssets(p.maxAssets !== null ? String(p.maxAssets) : '50');
    setFeatures(p.features.length > 0 ? p.features : []);
    setFeatureInput('');
    setIsPopular(p.isPopular);
    setIsActive(p.isActive);
    setSortOrder(String(p.sortOrder));
  };

  const openEditModal = async (p: SubscriptionPlanItem) => {
    setEditingId(p.id);
    applyPlanToForm(p);
    setEditorOpen(true);
    try {
      const fresh = await adminApi.getSubscriptionPlan(p.id);
      if (fresh.id) applyPlanToForm(fresh);
    } catch {
      // Keep list data if single fetch fails silently.
    }
  };

  const addFeature = () => {
    const trimmed = featureInput.trim();
    if (!trimmed) return;
    if (!features.includes(trimmed)) {
      setFeatures((prev) => [...prev, trimmed]);
    }
    setFeatureInput('');
  };

  const handleCycleChange = (next: BillingCycle) => {
    setBillingCycle(next);
    if (!editingId) {
      setDurationDays(String(DEFAULT_DAYS_BY_CYCLE[next]));
      if (next === 'free') {
        setPrice('0');
        setTrialDays('0');
      }
    }
  };

  const handleSavePlan = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);
    const numericDuration = Number(durationDays);
    const numericTrial = Number(trialDays);
    const numericOrder = Number(sortOrder);

    if (!trimmedName) {
      toast.error('Plan name is required.');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      toast.error('Price must be 0 or greater.');
      return;
    }
    if (Number.isNaN(numericTrial) || numericTrial < 0 || numericTrial > 90) {
      toast.error('Trial days must be between 0 and 90.');
      return;
    }

    const pendingFeat = featureInput.trim();
    const finalFeatures =
      pendingFeat && !features.includes(pendingFeat)
        ? [...features, pendingFeat]
        : features;

    const payload: UpsertSubscriptionPlanPayload = {
      name: trimmedName,
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
      price: numericPrice,
      currency: currency.trim().toUpperCase() || 'USD',
      billingCycle,
      durationDays: Number.isNaN(numericDuration) ? 0 : numericDuration,
      trialDays: numericTrial,
      features: finalFeatures,
      maxAssets: unlimitedAssets ? null : Math.max(0, Number(maxAssets) || 0),
      isPopular,
      isActive,
      sortOrder: Number.isNaN(numericOrder) ? 0 : numericOrder,
    };

    saveMutation.mutate(payload);
  };

  const columns: CommonTableColumn<SubscriptionPlanItem>[] = [
    {
      key: 'plan',
      header: 'Plan',
      render: (p) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <div className="h-9 w-9 rounded-xl bg-blue-50 text-[#0162FD] flex items-center justify-center shrink-0">
            <Crown className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-bold text-slate-900 truncate">{p.name}</p>
              {p.isPopular ? <StatusBadge label="Popular" tone="blue" /> : null}
            </div>
            <p className="text-[11px] font-mono text-slate-400 truncate">
              {p.slug || p.id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'pricing',
      header: 'Price & Cycle',
      render: (p) => (
        <div className="whitespace-nowrap">
          <p className="font-bold text-slate-900 tabular-nums">
            {p.price <= 0 ? 'Free' : formatMoney(p.price, p.currency)}
          </p>
          <p className="text-xs text-slate-500 capitalize">
            {p.billingCycle} &bull; {p.durationDays}d
          </p>
        </div>
      ),
    },
    {
      key: 'limits',
      header: 'Asset Limit & Trial',
      render: (p) => (
        <div className="space-y-1 whitespace-nowrap">
          <p className="text-xs font-semibold text-slate-700">
            {p.maxAssets === null ? 'Unlimited assets' : `Max ${p.maxAssets} assets`}
          </p>
          <p className="text-[11px] text-slate-500">
            {p.trialDays > 0 ? `${p.trialDays}-day free trial` : 'No free trial'}
          </p>
        </div>
      ),
    },
    {
      key: 'features',
      header: 'Features',
      render: (p) => (
        <div className="max-w-[260px]">
          {p.features.length > 0 ? (
            <p className="text-xs text-slate-600 line-clamp-2">
              {p.features.slice(0, 3).join(' • ')}
              {p.features.length > 3 ? ` (+${p.features.length - 3})` : ''}
            </p>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status & Order',
      render: (p) => (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <StatusBadge
            label={p.isActive ? 'Active' : 'Inactive'}
            tone={p.isActive ? 'emerald' : 'slate'}
          />
          <span className="text-xs font-mono text-slate-400">#{p.sortOrder}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (p) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => openEditModal(p)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(p)}
            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Subscription Plans
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure pricing, billing cycles, trial durations, and asset quotas ({total}{' '}
            plans).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void plansQuery.refetch()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:opacity-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Plan
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="sm:col-span-2">
          <CommonInput
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search plan name or slug..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>

        <CommonSelect
          value={cycleFilter}
          onChange={(e) => {
            setPage(1);
            setCycleFilter(e.target.value);
          }}
        >
          <option value="">All Cycles</option>
          <option value="free">Free</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
          <option value="lifetime">Lifetime</option>
        </CommonSelect>

        <CommonSelect
          value={activeFilter}
          onChange={(e) => {
            setPage(1);
            setActiveFilter(e.target.value);
          }}
        >
          <option value="">All Visibility</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive / Hidden</option>
        </CommonSelect>
      </div>

      {/* Common Table with Pagination */}
      <CommonTable
        columns={columns}
        data={plans}
        rowKey={(p) => p.id}
        loading={loading}
        error={error}
        emptyTitle="No subscription plans found"
        emptyDescription="Create a subscription plan and it will appear right here in the table."
        emptyAction={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0162FD] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create First Plan
          </button>
        }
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

      {/* Create / Edit Plan Common Modal */}
      <CommonModal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? 'Edit Subscription Plan' : 'Create Subscription Plan'}
        subtitle="Configure pricing, trial window, features, and visibility"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSavePlan} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <CommonFormField label="Plan Name" required>
              <CommonInput
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ownora Pro Monthly"
              />
            </CommonFormField>

            <CommonFormField label="Unique Slug (Optional)">
              <CommonInput
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="premium-monthly"
                className="font-mono"
              />
            </CommonFormField>
          </div>

          <CommonFormField label="Description">
            <CommonTextarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Subscribe to premium for unlimited asset tracking..."
            />
          </CommonFormField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <CommonFormField label="Price" required>
              <CommonInput
                type="number"
                min={0}
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </CommonFormField>

            <CommonFormField label="Currency">
              <CommonSelect
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="BDT">BDT</option>
              </CommonSelect>
            </CommonFormField>

            <CommonFormField label="Billing Cycle" required>
              <CommonSelect
                value={billingCycle}
                onChange={(e) =>
                  handleCycleChange(e.target.value as BillingCycle)
                }
              >
                <option value="free">free</option>
                <option value="monthly">monthly</option>
                <option value="yearly">yearly</option>
                <option value="lifetime">lifetime</option>
              </CommonSelect>
            </CommonFormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <CommonFormField label="Duration (Days)" required>
              <CommonInput
                type="number"
                min={0}
                required
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
              />
            </CommonFormField>

            <CommonFormField label="Free Trial (0-90d)">
              <CommonInput
                type="number"
                min={0}
                max={90}
                value={trialDays}
                onChange={(e) => setTrialDays(e.target.value)}
              />
            </CommonFormField>

            <CommonFormField label="Sort Order">
              <CommonInput
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </CommonFormField>
          </div>

          {/* Max Assets */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex flex-wrap items-center justify-between gap-3">
            <CommonCheckbox
              label="Unlimited Assets (maxAssets: null)"
              checked={unlimitedAssets}
              onChange={(e) => setUnlimitedAssets(e.target.checked)}
            />
            {!unlimitedAssets ? (
              <CommonInput
                type="number"
                min={1}
                value={maxAssets}
                onChange={(e) => setMaxAssets(e.target.value)}
                placeholder="Max assets limit"
                className="w-32"
              />
            ) : null}
          </div>

          {/* Features List */}
          <CommonFormField label="Plan Features">
            <div className="flex gap-2">
              <CommonInput
                type="text"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addFeature();
                  }
                }}
                placeholder="Add feature bullet..."
              />
              <button
                type="button"
                onClick={addFeature}
                className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
            {features.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {features.map((feat, idx) => (
                  <span
                    key={`${feat}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200/60 px-2.5 py-1 text-xs font-medium text-blue-800"
                  >
                    {feat}
                    <button
                      type="button"
                      onClick={() =>
                        setFeatures((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-blue-500 hover:text-blue-900 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
          </CommonFormField>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 pt-1">
            <CommonCheckbox
              label="Highlight as Popular"
              checked={isPopular}
              onChange={(e) => setIsPopular(e.target.checked)}
            />
            <CommonCheckbox
              label="Active / Visible to Users"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : editingId ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </form>
      </CommonModal>

      {/* Delete Plan Confirm Modal */}
      <CommonModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Subscription Plan?"
        maxWidth="max-w-md"
      >
        {deleteTarget ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Are you sure you want to delete{' '}
              <strong className="text-slate-900">{deleteTarget.name}</strong>?
              This action cannot be undone.
            </p>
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
                disabled={saving}
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Deleting...' : 'Delete Plan'}
              </button>
            </div>
          </div>
        ) : null}
      </CommonModal>
    </div>
  );
}
