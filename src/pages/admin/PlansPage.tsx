import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Crown,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatMoney } from '../../lib/format';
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

  const [plans, setPlans] = useState<SubscriptionPlanItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Query filters matching GET /api/admin/subscription-plans
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [cycleFilter, setCycleFilter] = useState('');

  // Modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SubscriptionPlanItem | null>(
    null,
  );

  // Form fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('9.99');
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

  const loadPlans = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.listSubscriptionPlans({
        page,
        limit: 12,
        search,
        isActive: activeFilter,
        billingCycle: cycleFilter,
      });
      setPlans(res.items);
      setTotalPages(res.totalPages);
      setTotal(res.total);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load subscription plans.',
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, activeFilter, cycleFilter]);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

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
    setSortOrder(String(plans.length + 1));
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

  const handleSavePlan = async (e: FormEvent) => {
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

    setSaving(true);
    try {
      const msg = editingId
        ? await adminApi.updateSubscriptionPlan(editingId, payload)
        : await adminApi.createSubscriptionPlan(payload);
      toast.success(msg);
      setEditorOpen(false);
      await loadPlans();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to save plan.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const msg = await adminApi.deleteSubscriptionPlan(deleteTarget.id);
      toast.success(msg);
      setDeleteTarget(null);
      await loadPlans();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to delete plan.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Subscription Plans
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure pricing, billing cycles, free trial durations, and asset limits ({total}{' '}
            plans).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadPlans}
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
        <div className="sm:col-span-2 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search plan name or slug..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={cycleFilter}
          onChange={(e) => {
            setPage(1);
            setCycleFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">All Cycles</option>
          <option value="free">Free</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
          <option value="lifetime">Lifetime</option>
        </select>

        <select
          value={activeFilter}
          onChange={(e) => {
            setPage(1);
            setActiveFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">All Visibility</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive / Hidden</option>
        </select>
      </div>

      {/* Plans Grid */}
      {error ? (
        <div className="rounded-2xl bg-white border border-red-200 p-8 text-center text-sm text-red-600 font-medium">
          {error}
        </div>
      ) : loading && plans.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading subscription plans...
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-3">
          <p className="text-sm text-slate-500">No subscription plans found.</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Create First Plan
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {plans.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between hover:border-blue-200 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Crown className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{p.name}</h3>
                      <p className="text-xs text-slate-400 font-mono">
                        {p.slug || p.id}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {p.isPopular ? (
                      <StatusBadge label="Popular" tone="blue" />
                    ) : null}
                    <StatusBadge
                      label={p.isActive ? 'Active' : 'Inactive'}
                      tone={p.isActive ? 'emerald' : 'slate'}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-slate-950">
                    {p.price <= 0 ? 'Free' : formatMoney(p.price, p.currency)}
                  </span>
                  <span className="text-xs text-slate-500">
                    / {p.billingCycle} ({p.durationDays}d)
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 font-medium">
                    {p.maxAssets === null
                      ? 'Unlimited assets'
                      : `Max ${p.maxAssets} assets`}
                  </span>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-blue-700 font-medium">
                    {p.trialDays > 0
                      ? `${p.trialDays}-day trial`
                      : 'No trial'}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-500">
                    Order: {p.sortOrder}
                  </span>
                </div>

                {p.description ? (
                  <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                    {p.description}
                  </p>
                ) : null}

                {p.features.length > 0 ? (
                  <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                    {p.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-slate-700"
                      >
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(p)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between text-xs text-slate-600 pt-2">
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}

      {/* Create / Edit Plan Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? 'Edit Subscription Plan' : 'Create Subscription Plan'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSavePlan} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Plan Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ownora Pro Monthly"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unique Slug (Optional)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="premium-monthly"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Subscribe to premium for unlimited asset tracking..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Price *
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="BDT">BDT</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Billing Cycle *
              </label>
              <select
                value={billingCycle}
                onChange={(e) =>
                  handleCycleChange(e.target.value as BillingCycle)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                <option value="free">free</option>
                <option value="monthly">monthly</option>
                <option value="yearly">yearly</option>
                <option value="lifetime">lifetime</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration (Days) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Free Trial (0-90d)
              </label>
              <input
                type="number"
                min={0}
                max={90}
                value={trialDays}
                onChange={(e) => setTrialDays(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sort Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Max Assets */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={unlimitedAssets}
                onChange={(e) => setUnlimitedAssets(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Unlimited Assets (`maxAssets: null`)
            </label>
            {!unlimitedAssets ? (
              <input
                type="number"
                min={1}
                value={maxAssets}
                onChange={(e) => setMaxAssets(e.target.value)}
                placeholder="Max assets limit"
                className="w-32 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm"
              />
            ) : null}
          </div>

          {/* Features List */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Plan Features
            </label>
            <div className="flex gap-2">
              <input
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
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={addFeature}
                className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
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
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isPopular}
                onChange={(e) => setIsPopular(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Highlight as Popular (`isPopular`)
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Active / Visible to Users (`isActive`)
            </label>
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
      </Modal>

      {/* Delete Plan Confirm Modal */}
      <Modal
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
                onClick={handleConfirmDelete}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Deleting...' : 'Delete Plan'}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
