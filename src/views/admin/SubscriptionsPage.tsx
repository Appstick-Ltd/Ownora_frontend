'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  CircleDollarSign,
  Globe2,
  Layers,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  TrendingUp,
} from 'lucide-react';
import {
  PageHeader,
  CommonCheckbox,
  CommonFormField,
  CommonInput,
  CommonModal,
  CommonSelect,
  CommonTable,
  TableToolbar,
  UserLink,
  type CommonTableColumn,
} from '../../components/common';
import {
  StatusBadge,
  formatEventLabel,
  toneForSubscriptionStatus,
} from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { currencyName, currencySymbol } from '../../lib/currency';
import { toUsd, useUsdRates } from '../../lib/fx';
import { formatDate, formatMoney } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
import type {
  AdminAssignSubscriptionPayload,
  SubscriptionTransactionItem,
} from '../../lib/types';

/** Country flag for a currency (first two letters of an ISO 4217 code are the country). */
function CurrencyFlag({ code }: { code: string }) {
  const [failed, setFailed] = useState(false);
  const cc = code.slice(0, 2).toLowerCase();
  if (failed || !/^[a-z]{2}$/.test(cc)) {
    return (
      <span className="h-5 w-7 rounded bg-slate-100 text-[11px] font-bold text-slate-600 flex items-center justify-center">
        {currencySymbol(code)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/w40/${cc}.png`}
      alt=""
      width={28}
      height={20}
      onError={() => setFailed(true)}
      className="h-5 w-7 rounded object-cover border border-slate-200"
    />
  );
}

export function SubscriptionsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);

  // Filters matching GET /api/admin/subscriptions
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [planSlugFilter, setPlanSlugFilter] = useState('');
  const [trialFilter, setTrialFilter] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState('');

  // Assign / Create subscription modal state
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignErrors, setAssignErrors] = useState<{ user?: string; plan?: string }>({});
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedPlanSlug, setSelectedPlanSlug] = useState('');
  const [assignStatus, setAssignStatus] =
    useState<AdminAssignSubscriptionPayload['status']>('active');
  const [durationDays, setDurationDays] = useState('');
  const [isTrial, setIsTrial] = useState(false);
  const [autoRenew, setAutoRenew] = useState(false);
  const [note, setNote] = useState('');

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
    event: eventFilter,
    planSlug: planSlugFilter.trim(),
    isTrial: trialFilter,
    currency: currencyFilter,
  };

  const {
    data,
    isPending,
    isFetching,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: queryKeys.subscriptions(queryParams),
    queryFn: () => adminApi.listSubscriptions(queryParams),
  });

  const summaryQuery = useQuery({
    queryKey: queryKeys.subscriptionSummary,
    queryFn: () => adminApi.getSubscriptionSummary(),
    retry: false,
  });
  const summary = summaryQuery.data;
  const ratesQuery = useUsdRates();
  const topCurrency = summary?.byCurrency[0];
  const combinedUsd = (() => {
    if (!summary || summary.byCurrency.length === 0) return null;
    let sum = 0;
    for (const c of summary.byCurrency) {
      const usd = toUsd(c.revenue, c.currency, ratesQuery.data);
      if (usd === null) return null;
      sum += usd;
    }
    return sum;
  })();

  const usersQuery = useQuery({
    queryKey: queryKeys.users({ page: 1, limit: 50 }),
    queryFn: () => adminApi.listUsers({ page: 1, limit: 50 }),
    enabled: assignOpen,
  });

  const plansQuery = useQuery({
    queryKey: queryKeys.plans({ page: 1, limit: 50 }),
    queryFn: () => adminApi.listSubscriptionPlans({ page: 1, limit: 50 }),
    enabled: assignOpen,
  });

  const assignMutation = useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: AdminAssignSubscriptionPayload;
    }) => adminApi.assignUserSubscription(userId, payload),
    onSuccess: async (msg) => {
      toast.success(msg);
      setAssignOpen(false);
      setPage(1);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'subscriptions'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
    onError: (err) => {
      const f = err instanceof ApiError ? err.fieldErrors : {};
      const mapped = { user: f.userId, plan: f.planId ?? f.plan };
      setAssignErrors(mapped);
      if (!mapped.user && !mapped.plan) {
        toast.error(
          err instanceof ApiError
            ? err.message
            : 'Failed to create user subscription.',
        );
      }
    },
  });

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;
  const loading = isPending || isFetching;
  const users = usersQuery.data?.items ?? [];
  const plans = plansQuery.data?.items ?? [];

  const error = queryError
    ? queryError instanceof ApiError
      ? queryError.message
      : 'Failed to load subscription transactions.'
    : null;

  useEffect(() => {
    if (assignOpen && !selectedUserId && users.length > 0) {
      setSelectedUserId(users[0].id);
    }
  }, [assignOpen, selectedUserId, users]);

  useEffect(() => {
    if (assignOpen && !selectedPlanSlug && plans.length > 0) {
      setSelectedPlanSlug(plans[0].slug || plans[0].id);
    }
  }, [assignOpen, selectedPlanSlug, plans]);

  const openAssignModal = () => {
    setSelectedUserId(users[0]?.id || '');
    setSelectedPlanSlug(plans[0]?.slug || plans[0]?.id || '');
    setAssignStatus('active');
    setDurationDays('');
    setIsTrial(false);
    setAutoRenew(false);
    setNote('Assigned via Admin Console');
    setAssignErrors({});
    setAssignOpen(true);
  };

  const handleAssignSubmit = (e: FormEvent) => {
    e.preventDefault();
    // Sent to the API as-is; its validation errors show under the fields.
    setAssignErrors({});
    const parsedDays = durationDays.trim()
      ? Number(durationDays.trim())
      : undefined;
    assignMutation.mutate({
      userId: selectedUserId,
      payload: {
        planId: selectedPlanSlug.trim(),
        status: assignStatus,
        durationDays:
          parsedDays && !Number.isNaN(parsedDays) ? parsedDays : undefined,
        isTrial,
        autoRenew,
        note: note.trim() || undefined,
      },
    });
  };

  const columns: CommonTableColumn<SubscriptionTransactionItem>[] = [
    {
      key: 'user',
      header: 'User',
      render: (txn) => (
        <div>
          <UserLink userId={txn.userId} name={txn.userName} className="block font-semibold text-slate-900" />
          {txn.userEmail ? (
            <p className="text-xs text-slate-500">{txn.userEmail}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'event',
      header: 'Event',
      render: (txn) => (
        <StatusBadge
          label={formatEventLabel(txn.event)}
          tone={toneForSubscriptionStatus(txn.event)}
        />
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      render: (txn) => (
        <div>
          <p className="font-semibold text-slate-800">{txn.planName}</p>
          {txn.planSlug ? (
            <p className="text-[11px] font-mono text-slate-400">
              {txn.planSlug}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      align: 'right',
      render: (txn) =>
        txn.isTrial || txn.amount <= 0 ? (
          <span className="text-xs font-semibold text-slate-400">Free</span>
        ) : (
          <span className="font-bold text-slate-900 tabular-nums">
            {formatMoney(txn.amount, txn.currency)}
          </span>
        ),
    },
    {
      key: 'tierType',
      header: 'Tier Type',
      render: (txn) =>
        txn.isTrial ? (
          <StatusBadge label="Free Trial" tone="blue" />
        ) : (
          <StatusBadge label="Subscription" tone="emerald" />
        ),
    },
    {
      key: 'methodNote',
      header: 'Method / Note',
      render: (txn) => (
        <div className="text-xs text-slate-600 max-w-[240px]">
          {txn.paymentMethod || txn.transactionId ? (
            <p className="font-medium text-slate-800 truncate">
              {[txn.paymentMethod?.toUpperCase(), txn.transactionId]
                .filter(Boolean)
                .join(' • ')}
            </p>
          ) : null}
          {txn.note ? (
            <p className="text-slate-500 truncate">{txn.note}</p>
          ) : null}
          {!txn.paymentMethod && !txn.transactionId && !txn.note ? '-' : null}
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      align: 'right',
      render: (txn) => (
        <span className="text-xs text-slate-500 whitespace-nowrap">
          {formatDate(txn.createdAt, true)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription History"
        subtitle={<>Audit user plan activations, free trials, renewals, cancellations &amp; admin grants ({total}{' '} records).</>}
      />

      {summary ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { title: 'Total Subscriptions', value: summary.totalRecords, icon: Layers, text: 'text-slate-950', tile: 'bg-violet-50 text-violet-600' },
              { title: 'Active Subscriptions', value: summary.activeCount, icon: CheckCircle2, text: 'text-emerald-600', tile: 'bg-emerald-50 text-emerald-600' },
              { title: 'Cancelled / Revoked', value: summary.cancelledCount, icon: RotateCcw, text: 'text-red-600', tile: 'bg-red-50 text-red-500' },
            ].map((c) => (
              <div
                key={c.title}
                className="flex items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200/90 px-5 py-5 shadow-2xs"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">{c.title}</p>
                  <p className={`mt-2 text-3xl font-black tabular-nums leading-none ${c.text}`}>
                    {c.value.toLocaleString()}
                  </p>
                </div>
                <span className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${c.tile}`}>
                  <c.icon className="h-5 w-5" />
                </span>
              </div>
            ))}

            <div className="flex items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200/90 px-5 py-5 shadow-2xs">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">Total Revenue</p>
                {topCurrency ? (
                  <p className="mt-2 text-3xl font-black tabular-nums leading-none text-slate-950 truncate">
                    {formatMoney(topCurrency.revenue, topCurrency.currency)}{' '}
                    <span className="text-xs font-semibold text-slate-400">
                      {topCurrency.currency}
                    </span>
                  </p>
                ) : (
                  <p className="mt-2 text-3xl font-black leading-none text-slate-950">0</p>
                )}
                {combinedUsd !== null ? (
                  <p className="mt-1.5 text-xs font-semibold text-emerald-600 tabular-nums">
                    = {formatMoney(combinedUsd, 'USD')} USD
                  </p>
                ) : null}
              </div>
              <span className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 bg-violet-50 text-violet-600">
                <TrendingUp className="h-5 w-5" />
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <CircleDollarSign className="h-4 w-4 text-violet-500" />
                <h2 className="text-sm font-extrabold text-slate-950">
                  Revenue by Currency
                </h2>
                <span className="text-xs text-slate-400">
                  Click a currency to filter the table
                </span>
              </div>
              {combinedUsd !== null ? (
                <p className="text-xs text-slate-500">
                  Combined:{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {formatMoney(combinedUsd, 'USD')} USD
                  </strong>
                </p>
              ) : null}
            </div>

            <div className="flex flex-col lg:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  setCurrencyFilter('');
                  setPage(1);
                }}
                aria-pressed={currencyFilter === ''}
                className={`lg:w-52 shrink-0 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                  currencyFilter === ''
                    ? 'border-violet-400 bg-violet-50/60 ring-2 ring-violet-500/10'
                    : 'border-slate-200 bg-white hover:border-violet-300 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Globe2 className="h-4 w-4 text-violet-500" />
                  All ({summary.totalRecords})
                  {currencyFilter === '' ? (
                    <span className="rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700">
                      Active
                    </span>
                  ) : null}
                </span>
                <span className="mt-1.5 block text-xl font-black text-slate-950 tabular-nums leading-tight">
                  {combinedUsd !== null ? (
                    <>
                      {formatMoney(combinedUsd, 'USD')}{' '}
                      <span className="text-xs font-semibold text-slate-400">USD</span>
                    </>
                  ) : (
                    <>
                      {summary.byCurrency.length}{' '}
                      <span className="text-sm font-bold text-slate-500">
                        {summary.byCurrency.length === 1 ? 'currency' : 'currencies'}
                      </span>
                    </>
                  )}
                </span>
                <span className="block text-[11px] text-slate-500">
                  {summary.activeCount} active subscriptions
                </span>
              </button>

              <div className="flex-1 grid gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(210px,1fr))]">
                {summary.byCurrency.map((c) => {
                  const selected = currencyFilter === c.currency;
                  return (
                    <button
                      key={c.currency}
                      type="button"
                      onClick={() => {
                        setCurrencyFilter(selected ? '' : c.currency);
                        setPage(1);
                      }}
                      aria-pressed={selected}
                      title={`Click to filter table by ${c.currency}`}
                      className={`rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/10'
                          : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 min-w-0">
                          <CurrencyFlag code={c.currency} />
                          <span className="text-sm font-extrabold text-slate-950">
                            {c.currency}
                          </span>
                          <span className="text-[11px] text-slate-400 truncate">
                            ({currencyName(c.currency)})
                          </span>
                        </span>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {c.sales} {c.sales === 1 ? 'sale' : 'sales'}
                        </span>
                      </span>
                      <span className="mt-1.5 block text-xl font-black text-slate-950 tabular-nums leading-tight">
                        {formatMoney(c.revenue, c.currency)}
                      </span>
                      <span
                        className={`mt-0.5 flex items-center justify-end gap-1 text-[11px] ${
                          c.active > 0 ? 'text-emerald-600 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {c.active > 0 ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        ) : null}
                        {c.active} active
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      ) : null}

      <TableToolbar
        search={
          <CommonInput
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search user, plan or transaction ID..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        }
      >
        <div className="w-full sm:w-40">
          <CommonSelect
            value={eventFilter}
            onChange={(e) => {
              setPage(1);
              setEventFilter(e.target.value);
            }}
          >
            <option value="">All Events</option>
            <option value="trial_started">trial_started</option>
            <option value="subscribed">subscribed</option>
            <option value="renewed">renewed</option>
            <option value="cancelled">cancelled</option>
            <option value="admin_assigned">admin_assigned</option>
          </CommonSelect>
        </div>

        <div className="w-full sm:w-40">
          <CommonInput
            type="text"
            value={planSlugFilter}
            onChange={(e) => {
              setPage(1);
              setPlanSlugFilter(e.target.value);
            }}
            placeholder="Filter planSlug..."
          />
        </div>

        <div className="w-full sm:w-36">
          <CommonSelect
            value={trialFilter}
            onChange={(e) => {
              setPage(1);
              setTrialFilter(e.target.value);
            }}
          >
            <option value="">All Types</option>
            <option value="true">Trials Only</option>
            <option value="false">Paid Only</option>
          </CommonSelect>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
        <button
          type="button"
          onClick={openAssignModal}
          className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:opacity-95 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Subscription
        </button>
      </TableToolbar>

      {/* Common Table with Pagination */}
      <CommonTable
        columns={columns}
        data={items}
        rowKey={(txn) => txn.id}
        loading={loading}
        error={error}
        emptyTitle="No subscription activity found"
        emptyDescription="No subscription or trial transactions match your filters."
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

      {/* Create / Assign Subscription Common Modal */}
      <CommonModal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Create Subscription Assignment"
        subtitle="Assign a subscription or trial directly to a user account"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleAssignSubmit} noValidate className="space-y-4">
          <CommonFormField label="Select User" required error={assignErrors.user}>
            <CommonSelect
              value={selectedUserId}
              invalid={Boolean(assignErrors.user)}
              onChange={(e) => {
                setSelectedUserId(e.target.value);
                setAssignErrors((p) => ({ ...p, user: undefined }));
              }}
            >
              {users.length === 0 ? (
                <option value="">Loading users...</option>
              ) : (
                users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))
              )}
            </CommonSelect>
          </CommonFormField>

          <CommonFormField label="Select Plan" required error={assignErrors.plan}>
            <CommonSelect
              value={selectedPlanSlug}
              invalid={Boolean(assignErrors.plan)}
              onChange={(e) => {
                setSelectedPlanSlug(e.target.value);
                setAssignErrors((p) => ({ ...p, plan: undefined }));
              }}
            >
              {plans.length === 0 ? (
                <option value="">Loading plans...</option>
              ) : (
                plans.map((p) => (
                  <option key={p.id} value={p.slug || p.id}>
                    {p.name} ({p.price <= 0 ? 'Free' : `${p.currency} ${p.price}`})
                  </option>
                ))
              )}
            </CommonSelect>
          </CommonFormField>

          <div className="grid grid-cols-2 gap-3">
            <CommonFormField label="Status" required>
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

            <CommonFormField label="Duration (Days)">
              <CommonInput
                type="number"
                min={1}
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                placeholder="e.g. 30"
              />
            </CommonFormField>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <CommonCheckbox
              label="Mark as Trial"
              checked={isTrial}
              onChange={(e) => setIsTrial(e.target.checked)}
            />
            <CommonCheckbox
              label="Enable Auto-Renew"
              checked={autoRenew}
              onChange={(e) => setAutoRenew(e.target.checked)}
            />
          </div>

          <CommonFormField label="Admin Note">
            <CommonInput
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Granted complimentary pro access"
            />
          </CommonFormField>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setAssignOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={assignMutation.isPending}
              className="rounded-xl ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {assignMutation.isPending ? 'Creating...' : 'Create Subscription'}
            </button>
          </div>
        </form>
      </CommonModal>
    </div>
  );
}
