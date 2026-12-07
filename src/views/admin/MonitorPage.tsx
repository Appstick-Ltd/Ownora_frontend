'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw, Search, ShieldCheck, ShoppingBag, Wallet } from 'lucide-react';
import {
  CommonInput,
  CommonSelect,
  CommonTable,
  type CommonTableColumn,
} from '../../components/common';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { formatDate, formatMoney } from '../../lib/format';
import { queryKeys } from '../../lib/queries';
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
  const [limit, setLimit] = useState(15);

  const purchasesQuery = useQuery({
    queryKey: queryKeys.purchases({
      page,
      limit,
      search,
      purchaseType: filter,
    }),
    queryFn: () =>
      adminApi.listAdminPurchases({
        page,
        limit,
        search,
        purchaseType: filter,
      }),
    enabled: tab === 'purchases',
  });

  const assetsQuery = useQuery({
    queryKey: queryKeys.assets({
      page,
      limit,
      search,
      warrantyStatus: filter,
    }),
    queryFn: () =>
      adminApi.listAdminAssets({
        page,
        limit,
        search,
        warrantyStatus: filter,
      }),
    enabled: tab === 'assets',
  });

  const warrantiesQuery = useQuery({
    queryKey: queryKeys.warranties({
      page,
      limit,
      search,
      status: filter || 'all',
    }),
    queryFn: () =>
      adminApi.listAdminWarranties({
        page,
        limit,
        search,
        status: filter || 'all',
      }),
    enabled: tab === 'warranties',
  });

  const activeQuery =
    tab === 'purchases'
      ? purchasesQuery
      : tab === 'assets'
        ? assetsQuery
        : warrantiesQuery;

  useEffect(() => {
    if (activeQuery.error) {
      toast.error(
        activeQuery.error instanceof ApiError
          ? activeQuery.error.message
          : 'Failed to load monitor records.',
      );
    }
  }, [activeQuery.error, toast]);

  const purchases = purchasesQuery.data?.items ?? [];
  const assets = assetsQuery.data?.items ?? [];
  const warranties = warrantiesQuery.data?.items ?? [];
  const totalPages = activeQuery.data?.totalPages ?? 1;
  const total = activeQuery.data?.total ?? 0;
  const loading = activeQuery.isPending || activeQuery.isFetching;

  const purchaseColumns: CommonTableColumn<MonitorPurchaseItem>[] = [
    {
      key: 'product',
      header: 'Product',
      render: (p) => (
        <span className="font-semibold text-slate-900">{p.productName}</span>
      ),
    },
    {
      key: 'user',
      header: 'User',
      render: (p) => (
        <div>
          <p className="text-slate-800 font-medium">{p.userName}</p>
          <p className="text-xs text-slate-400">{p.userEmail || '—'}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category / Brand',
      render: (p) => (
        <span className="text-xs text-slate-600">
          {[p.categoryName, p.brandName].filter(Boolean).join(' • ') || '—'}
        </span>
      ),
    },
    {
      key: 'channel',
      header: 'Channel',
      render: (p) => (
        <StatusBadge
          label={p.purchaseType}
          tone={p.purchaseType === 'online' ? 'blue' : 'slate'}
        />
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (p) => (
        <span className="font-bold text-slate-900 tabular-nums">
          {formatMoney(p.amount, p.currency)}
        </span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (p) => (
        <span className="text-xs text-slate-500">
          {formatDate(p.purchaseDate ?? p.createdAt)}
        </span>
      ),
    },
  ];

  const assetColumns: CommonTableColumn<MonitorAssetItem>[] = [
    {
      key: 'asset',
      header: 'Asset',
      render: (a) => (
        <span className="font-semibold text-slate-900">{a.assetName}</span>
      ),
    },
    {
      key: 'owner',
      header: 'Owner',
      render: (a) => (
        <div>
          <p className="text-slate-800 font-medium">{a.userName}</p>
          <p className="text-xs text-slate-400">{a.userEmail || '—'}</p>
        </div>
      ),
    },
    {
      key: 'purchaseValue',
      header: 'Purchase Value',
      render: (a) => (
        <span className="text-slate-600 tabular-nums">
          {formatMoney(a.purchaseValue, a.currency)}
        </span>
      ),
    },
    {
      key: 'currentValue',
      header: 'Current Value',
      render: (a) => (
        <span className="font-bold text-emerald-700 tabular-nums">
          {formatMoney(a.currentValue, a.currency)}
        </span>
      ),
    },
    {
      key: 'warranty',
      header: 'Warranty',
      render: (a) => (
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
      ),
    },
  ];

  const warrantyColumns: CommonTableColumn<MonitorWarrantyItem>[] = [
    {
      key: 'item',
      header: 'Item',
      render: (w) => (
        <span className="font-semibold text-slate-900">{w.itemName}</span>
      ),
    },
    {
      key: 'owner',
      header: 'Owner',
      render: (w) => (
        <div>
          <p className="text-slate-800 font-medium">{w.userName}</p>
          <p className="text-xs text-slate-400">{w.userEmail || '—'}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (w) => (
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
      ),
    },
    {
      key: 'expiry',
      header: 'Warranty Expiry',
      render: (w) => (
        <span className="text-xs text-slate-600">
          {formatDate(w.warrantyEndDate)}
        </span>
      ),
    },
    {
      key: 'daysLeft',
      header: 'Days Left',
      render: (w) => (
        <span className="font-semibold text-slate-700 tabular-nums">
          {w.daysRemaining !== undefined ? `${w.daysRemaining}d` : '—'}
        </span>
      ),
    },
  ];

  const paginationConfig = {
    page,
    totalPages,
    total,
    limit,
    onPageChange: setPage,
    onLimitChange: (next: number) => {
      setPage(1);
      setLimit(next);
    },
  };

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
                  ? 'bg-[#0162FD] text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-56">
            <CommonInput
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={`Search ${tab}...`}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="w-40">
            <CommonSelect
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(1);
              }}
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
            </CommonSelect>
          </div>

          <button
            type="button"
            onClick={() => void activeQuery.refetch()}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Common Table with Pagination */}
      {tab === 'purchases' ? (
        <CommonTable
          columns={purchaseColumns}
          data={purchases}
          rowKey={(p) => p.id}
          loading={loading}
          emptyTitle="No purchases found"
          pagination={paginationConfig}
        />
      ) : tab === 'assets' ? (
        <CommonTable
          columns={assetColumns}
          data={assets}
          rowKey={(a) => a.id}
          loading={loading}
          emptyTitle="No assets found"
          pagination={paginationConfig}
        />
      ) : (
        <CommonTable
          columns={warrantyColumns}
          data={warranties}
          rowKey={(w) => w.id}
          loading={loading}
          emptyTitle="No warranty records found"
          pagination={paginationConfig}
        />
      )}
    </div>
  );
}
