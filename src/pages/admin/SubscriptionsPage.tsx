import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import {
  StatusBadge,
  formatEventLabel,
  toneForSubscriptionStatus,
} from '../../components/StatusBadge';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate, formatMoney } from '../../lib/format';
import type { SubscriptionTransactionItem } from '../../lib/types';

export function SubscriptionsPage() {
  const [items, setItems] = useState<SubscriptionTransactionItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters matching GET /api/admin/subscriptions
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [planSlugFilter, setPlanSlugFilter] = useState('');
  const [trialFilter, setTrialFilter] = useState('');

  useEffect(() => {
    const id = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(id);
  }, [searchInput]);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.listSubscriptions({
        page,
        limit: 15,
        search,
        event: eventFilter,
        planSlug: planSlugFilter.trim(),
        isTrial: trialFilter,
      });
      setItems(res.items);
      setTotalPages(res.totalPages);
      setTotal(res.total);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load subscription transactions.',
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, eventFilter, planSlugFilter, trialFilter]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            Subscription &amp; Trial Transactions
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Audit user upgrades, free trial activations, renewals, cancellations &amp; admin grants ({total}{' '}
            records).
          </p>
        </div>

        <button
          type="button"
          onClick={loadTransactions}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search user, plan or transaction ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={eventFilter}
          onChange={(e) => {
            setPage(1);
            setEventFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">All Events</option>
          <option value="trial_started">trial_started</option>
          <option value="subscribed">subscribed</option>
          <option value="renewed">renewed</option>
          <option value="cancelled">cancelled</option>
          <option value="admin_assigned">admin_assigned</option>
        </select>

        <input
          type="text"
          value={planSlugFilter}
          onChange={(e) => {
            setPage(1);
            setPlanSlugFilter(e.target.value);
          }}
          placeholder="Filter planSlug..."
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
        />

        <select
          value={trialFilter}
          onChange={(e) => {
            setPage(1);
            setTrialFilter(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">All Types</option>
          <option value="true">Trials Only</option>
          <option value="false">Paid Only</option>
        </select>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        {error ? (
          <div className="p-8 text-center text-sm text-red-600 font-medium">
            {error}
          </div>
        ) : loading && items.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading transactions...
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No subscription or trial transactions match these filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Event</th>
                  <th className="py-3.5 px-4">Plan</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Payment / Note</th>
                  <th className="py-3.5 px-5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {items.map((txn) => (
                  <tr
                    key={txn.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">
                        {txn.userName}
                      </p>
                      {txn.userEmail ? (
                        <p className="text-xs text-slate-500">{txn.userEmail}</p>
                      ) : null}
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge
                        label={formatEventLabel(txn.event)}
                        tone={toneForSubscriptionStatus(txn.event)}
                      />
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">
                        {txn.planName}
                      </p>
                      {txn.planSlug ? (
                        <p className="text-[11px] font-mono text-slate-400">
                          {txn.planSlug}
                        </p>
                      ) : null}
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {txn.isTrial && txn.amount <= 0 ? (
                        <StatusBadge label="Free Trial" tone="blue" />
                      ) : (
                        formatMoney(txn.amount, txn.currency)
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-[240px]">
                      {txn.paymentMethod || txn.transactionId ? (
                        <p className="font-medium text-slate-800 truncate">
                          {[
                            txn.paymentMethod?.toUpperCase(),
                            txn.transactionId,
                          ]
                            .filter(Boolean)
                            .join(' • ')}
                        </p>
                      ) : null}
                      {txn.note ? (
                        <p className="text-slate-500 truncate">{txn.note}</p>
                      ) : null}
                      {!txn.paymentMethod && !txn.transactionId && !txn.note
                        ? '—'
                        : null}
                    </td>

                    <td className="py-3.5 px-5 text-right text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(txn.createdAt, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 ? (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong> (
              {total} total)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
