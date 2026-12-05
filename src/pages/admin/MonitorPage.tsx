import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck, ShoppingBag, Wallet } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate, formatMoney } from '../../lib/format';
import type {
  MonitorAssetItem,
  MonitorPurchaseItem,
  MonitorWarrantyItem,
} from '../../lib/types';

type MonitorTab = 'purchases' | 'assets' | 'warranties';

export function MonitorPage() {
  const toast = useToast();

  const [tab, setTab] = useState<MonitorTab>('purchases');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [purchases, setPurchases] = useState<MonitorPurchaseItem[]>([]);
  const [assets, setAssets] = useState<MonitorAssetItem[]>([]);
  const [warranties, setWarranties] = useState<MonitorWarrantyItem[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 'purchases') {
        const res = await adminApi.listAdminPurchases({
          page,
          limit: 15,
          search,
          purchaseType: filter,
        });
        setPurchases(res.items);
        setTotalPages(res.totalPages);
      } else if (tab === 'assets') {
        const res = await adminApi.listAdminAssets({
          page,
          limit: 15,
          search,
          warrantyStatus: filter,
        });
        setAssets(res.items);
        setTotalPages(res.totalPages);
      } else {
        const res = await adminApi.listAdminWarranties({
          page,
          limit: 15,
          search,
          status: filter || 'all',
        });
        setWarranties(res.items);
        setTotalPages(res.totalPages);
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to load monitor records.',
      );
    } finally {
      setLoading(false);
    }
  }, [filter, page, search, tab, toast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
          Platform Monitor
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Audit purchases, tracked assets, and expiring warranties across all users.
        </p>
      </div>

      {/* Tabs + Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-2xl bg-white border border-slate-200 p-1 shadow-xs">
          {[
            { key: 'purchases', label: 'Purchases', icon: ShoppingBag },
            { key: 'assets', label: 'Assets', icon: Wallet },
            { key: 'warranties', label: 'Warranties', icon: ShieldCheck },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setTab(item.key as MonitorTab);
                setFilter('');
                setSearch('');
                setPage(1);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                tab === item.key
                  ? 'bg-slate-950 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={`Search ${tab}...`}
            className="w-56 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            {tab === 'purchases' ? (
              <>
                <option value="">All Types</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
              </>
            ) : (
              <>
                <option value="">All Warranties</option>
                <option value="active">Active</option>
                <option value="expiring_soon">Expiring Soon</option>
                <option value="expired">Expired</option>
              </>
            )}
          </select>

          <button
            type="button"
            onClick={loadData}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="ownora-card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading {tab}...
          </div>
        ) : (
          <div className="overflow-x-auto">
            {tab === 'purchases' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Product</th>
                    <th className="py-3.5 px-4">User</th>
                    <th className="py-3.5 px-4">Category / Brand</th>
                    <th className="py-3.5 px-4">Channel</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {purchases.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No purchases found.
                      </td>
                    </tr>
                  ) : (
                    purchases.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5 font-semibold text-slate-900">
                          {p.productName}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-slate-800 font-medium">{p.userName}</p>
                          <p className="text-xs text-slate-400">{p.userEmail || '—'}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          {[p.categoryName, p.brandName].filter(Boolean).join(' • ') || '—'}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge
                            label={p.purchaseType}
                            tone={p.purchaseType === 'online' ? 'blue' : 'slate'}
                          />
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 tabular-nums">
                          {formatMoney(p.amount, p.currency)}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-slate-500">
                          {formatDate(p.purchaseDate ?? p.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : tab === 'assets' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Asset</th>
                    <th className="py-3.5 px-4">Owner</th>
                    <th className="py-3.5 px-4">Purchase Value</th>
                    <th className="py-3.5 px-4">Current Value</th>
                    <th className="py-3.5 px-5">Warranty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {assets.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        No assets found.
                      </td>
                    </tr>
                  ) : (
                    assets.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5 font-semibold text-slate-900">
                          {a.assetName}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-slate-800 font-medium">{a.userName}</p>
                          <p className="text-xs text-slate-400">{a.userEmail || '—'}</p>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                          {formatMoney(a.purchaseValue, a.currency)}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-emerald-700 tabular-nums">
                          {formatMoney(a.currentValue, a.currency)}
                        </td>
                        <td className="py-3.5 px-5">
                          <StatusBadge
                            label={a.warrantyStatus || 'none'}
                            tone={
                              a.warrantyStatus === 'active'
                                ? 'emerald'
                                : a.warrantyStatus === 'expiring_soon'
                                  ? 'amber'
                                  : a.warrantyStatus === 'expired'
                                    ? 'red'
                                    : 'slate'
                            }
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Item</th>
                    <th className="py-3.5 px-4">Owner</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Warranty Expiry</th>
                    <th className="py-3.5 px-5">Days Left</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {warranties.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        No warranty records found.
                      </td>
                    </tr>
                  ) : (
                    warranties.map((w) => (
                      <tr key={w.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5 font-semibold text-slate-900">
                          {w.itemName}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-slate-800 font-medium">{w.userName}</p>
                          <p className="text-xs text-slate-400">{w.userEmail || '—'}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge
                            label={w.status}
                            tone={
                              w.status === 'active'
                                ? 'emerald'
                                : w.status === 'expiring_soon'
                                  ? 'amber'
                                  : 'red'
                            }
                          />
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          {formatDate(w.warrantyEndDate)}
                        </td>
                        <td className="py-3.5 px-5 font-semibold text-slate-700 tabular-nums">
                          {w.daysRemaining !== undefined ? `${w.daysRemaining}d` : '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}

        {totalPages > 1 ? (
          <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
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
