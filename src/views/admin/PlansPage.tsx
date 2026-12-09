'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Crown,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  PageHeader,
  CommonInput,
  CommonModal,
  CommonSelect,
  CommonTable,
  TableToolbar,
  type CommonTableColumn,
} from '../../components/common';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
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
  quarterly: 90,
  half_yearly: 180,
  yearly: 365,
  lifetime: 0,
};

type PlanErrors = Partial<
  Record<'name' | 'price' | 'durationDays' | 'trialDays' | 'maxAssets', string>
>;

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label}
        {required ? <span className="text-red-500 ml-0.5">*</span> : null}
        {hint ? (
          <span className="ml-1.5 font-normal text-slate-400">({hint})</span>
        ) : null}
      </Label>
      {children}
      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}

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
  const [focusFeature, setFocusFeature] = useState<number | null>(null);
  const [isPopular, setIsPopular] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState('1');
  const [errors, setErrors] = useState<PlanErrors>({});
  const clearError = (key: keyof PlanErrors) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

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
    setErrors({});
    setName('');
    setDescription('');
    setPrice('');
    setCurrency('USD');
    setBillingCycle('monthly');
    setDurationDays('');
    setTrialDays('0');
    setUnlimitedAssets(true);
    setMaxAssets('50');
    setFeatures(['']);
    setIsPopular(false);
    setIsActive(true);
    setSortOrder(String(total + 1));
    setEditorOpen(true);
  };

  const applyPlanToForm = (p: SubscriptionPlanItem) => {
    setName(p.name);
    setDescription(p.description);
    setPrice(String(p.price));
    setCurrency(p.currency || 'USD');
    const validCycle: BillingCycle = [
      'free',
      'monthly',
      'quarterly',
      'half_yearly',
      'yearly',
      'lifetime',
    ].includes(
      p.billingCycle,
    )
      ? (p.billingCycle as BillingCycle)
      : 'monthly';
    setBillingCycle(validCycle);
    setDurationDays(String(p.durationDays));
    setTrialDays(String(p.trialDays));
    setUnlimitedAssets(p.maxAssets === null);
    setMaxAssets(p.maxAssets !== null ? String(p.maxAssets) : '50');
    setFeatures(p.features.length > 0 ? p.features : ['']);
    setIsPopular(p.isPopular);
    setIsActive(p.isActive);
    setSortOrder(String(p.sortOrder));
  };

  const openEditModal = async (p: SubscriptionPlanItem) => {
    setEditingId(p.id);
    setErrors({});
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
    setFeatures((prev) => {
      setFocusFeature(prev.length);
      return [...prev, ''];
    });
  };

  const updateFeature = (idx: number, value: string) =>
    setFeatures((prev) => prev.map((f, i) => (i === idx ? value : f)));

  const removeFeature = (idx: number) =>
    setFeatures((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      return next.length > 0 ? next : [''];
    });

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

    const next: PlanErrors = {};
    if (!trimmedName) next.name = 'Plan name is required.';
    if (price.trim() === '' || Number.isNaN(numericPrice) || numericPrice < 0) {
      next.price = price.trim() === '' ? 'Price is required.' : 'Price must be 0 or greater.';
    }
    if (
      durationDays.trim() === '' ||
      Number.isNaN(numericDuration) ||
      numericDuration < 0
    ) {
      next.durationDays =
        durationDays.trim() === ''
          ? 'Duration is required.'
          : 'Duration must be 0 or greater.';
    }
    if (trialDays.trim() !== '' && (Number.isNaN(numericTrial) || numericTrial < 0 || numericTrial > 90)) {
      next.trialDays = 'Trial must be between 0 and 90 days.';
    }
    if (!unlimitedAssets && !(Number(maxAssets) >= 1)) {
      next.maxAssets = 'Enter a limit of at least 1.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const finalFeatures = Array.from(
      new Set(features.map((f) => f.trim()).filter(Boolean)),
    );

    const payload: UpsertSubscriptionPlanPayload = {
      name: trimmedName,
      ...(description.trim() ? { description: description.trim() } : {}),
      price: numericPrice,
      currency: currency.trim().toUpperCase() || 'USD',
      billingCycle,
      durationDays: Number.isNaN(numericDuration) ? 0 : numericDuration,
      trialDays: Number.isNaN(numericTrial) ? 0 : numericTrial,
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
              {p.isPopular ? <StatusBadge label="Recommended" tone="blue" /> : null}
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
      <PageHeader
        title="Subscription Plans"
        subtitle={<>Configure pricing, billing cycles, trial durations, and asset quotas ({total}{' '}plans).</>}
      />

      <TableToolbar
        search={
          <CommonInput
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search plan name or slug..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        }
      >
        <div className="w-full sm:w-40">
          <CommonSelect
            value={cycleFilter}
            onChange={(e) => {
              setPage(1);
              setCycleFilter(e.target.value);
            }}
          >
            <option value="">All Cycles</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="half_yearly">Half-yearly</option>
            <option value="yearly">Yearly</option>
            <option value="lifetime">Lifetime</option>
          </CommonSelect>
        </div>

        <div className="w-full sm:w-44">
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

        <button
          type="button"
          onClick={() => void plansQuery.refetch()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:opacity-95 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Plan
        </button>
      </TableToolbar>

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
        maxWidth="max-w-2xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="plan-form" disabled={saving} className="min-w-32">
              {saving ? 'Saving...' : editingId ? 'Update Plan' : 'Create Plan'}
            </Button>
          </>
        }
      >
        <form id="plan-form" onSubmit={handleSavePlan} noValidate className="space-y-5">
          <div className="grid gap-4">
            <Field label="Plan Name" required error={errors.name}>
              <Input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError('name');
                }}
                aria-invalid={Boolean(errors.name)}
                placeholder="Ownora Pro Monthly"
              />
            </Field>
          </div>

          <Field label="Description" hint="Optional">
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Subscribe to premium for unlimited asset tracking..."
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Price" required error={errors.price}>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  clearError('price');
                }}
                aria-invalid={Boolean(errors.price)}
                placeholder="0.00"
              />
            </Field>

            <Field label="Currency">
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['USD', 'EUR', 'GBP', 'BDT'].map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Billing Cycle" required>
              <Select
                value={billingCycle}
                onValueChange={(v) => handleCycleChange(v as BillingCycle)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="half_yearly">Half-yearly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Duration (Days)" required error={errors.durationDays}>
              <Input
                type="number"
                min={0}
                value={durationDays}
                onChange={(e) => {
                  setDurationDays(e.target.value);
                  clearError('durationDays');
                }}
                aria-invalid={Boolean(errors.durationDays)}
              />
            </Field>

            <Field label="Free Trial (0-90d)" error={errors.trialDays}>
              <Input
                type="number"
                min={0}
                max={90}
                value={trialDays}
                onChange={(e) => {
                  setTrialDays(e.target.value);
                  clearError('trialDays');
                }}
                aria-invalid={Boolean(errors.trialDays)}
              />
            </Field>

            <Field label="Sort Order">
              <Input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </Field>
          </div>

          {/* Max Assets */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label htmlFor="unlimited-assets" className="text-sm">
                  Unlimited assets
                </Label>
                <p className="mt-1 text-xs text-slate-500">
                  Turn off to set a maximum asset limit.
                </p>
              </div>
              <Switch
                id="unlimited-assets"
                checked={unlimitedAssets}
                onCheckedChange={setUnlimitedAssets}
              />
            </div>
            {!unlimitedAssets ? (
              <Field label="Max Assets" required error={errors.maxAssets}>
                <Input
                  type="number"
                  min={1}
                  value={maxAssets}
                  onChange={(e) => {
                    setMaxAssets(e.target.value);
                    clearError('maxAssets');
                  }}
                  aria-invalid={Boolean(errors.maxAssets)}
                  placeholder="e.g. 50"
                />
              </Field>
            ) : null}
          </div>

          {/* Features List */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label className="text-sm">Plan Features</Label>
                <p className="mt-1 text-xs text-slate-500">
                  Shown as bullet points on the pricing card.
                </p>
              </div>
              <Button variant="outline" onClick={addFeature} className="h-9 shrink-0">
                <Plus className="h-4 w-4" />
                Add Feature
              </Button>
            </div>

            <div className="space-y-2">
              {features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[11px] font-bold text-[#0162FD]">
                    {idx + 1}
                  </span>
                  <Input
                    autoFocus={focusFeature === idx}
                    value={feat}
                    onChange={(e) => updateFeature(idx, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addFeature();
                      }
                    }}
                    placeholder={`Feature ${idx + 1}, e.g. Warranty expiry reminders`}
                  />
                  <button
                    type="button"
                    aria-label={`Remove feature ${idx + 1}`}
                    onClick={() => removeFeature(idx)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Status & Recommended */}
          <div className="rounded-xl border border-slate-200 divide-y divide-slate-100">
            <div className="flex items-center justify-between gap-3 p-4">
              <div>
                <Label htmlFor="plan-status" className="text-sm">
                  Status:{' '}
                  <span className={isActive ? 'text-emerald-600' : 'text-slate-500'}>
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                </Label>
                <p className="mt-1 text-xs text-slate-500">
                  Active plans are visible to users and can be subscribed to.
                </p>
              </div>
              <Switch id="plan-status" checked={isActive} onCheckedChange={setIsActive} />
            </div>
            <div className="flex items-center justify-between gap-3 p-4">
              <div>
                <Label htmlFor="plan-recommended" className="text-sm">
                  Recommended
                </Label>
                <p className="mt-1 text-xs text-slate-500">
                  Highlight this plan as the recommended choice.
                </p>
              </div>
              <Switch
                id="plan-recommended"
                checked={isPopular}
                onCheckedChange={setIsPopular}
              />
            </div>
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
