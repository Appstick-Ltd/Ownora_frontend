'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw, Search, ShieldCheck, ShoppingBag, Wallet } from 'lucide-react';
import {
  PageHeader,
  CommonInput,
  CommonSelect,
  CommonTable,
  TableToolbar,
  UserLink,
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

export type MonitorKind = 'purchases' | 'assets' | 'warranties';

const META: Record<
  MonitorKind,
  { title: string; subtitle: string; searchPlaceholder: string; emptyTitle: string }
> = {
  purchases: {
    title: 'All Purchases',
    subtitle: 'Browse and audit every purchase and receipt record across all users.',
    searchPlaceholder: 'Search purchases by item or user...',
    emptyTitle: 'No purchases found',
  },
  assets: {
    title: 'All Assets',
    subtitle: 'Monitor promoted assets, purchase prices, and current resale valuations.',
    searchPlaceholder: 'Search assets by name or owner...',
    emptyTitle: 'No assets found',
  },
  warranties: {
    title: 'Warranties & Coverage',
    subtitle: 'Track active, expiring soon, and expired warranty timelines across users.',
    searchPlaceholder: 'Search warranties by item or owner...',
    emptyTitle: 'No warranty records found',
  },
};

const PURCHASE_COLUMNS: CommonTableColumn<MonitorPurchaseItem>[] = [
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
        <UserLink userId={p.userId} name={p.userName} className="block text-slate-800 font-medium" />
        <p className="text-xs text-slate-400">{p.userEmail || '-'}</p>
      </div>
    ),
  },
  {
    key: 'category',
    header: 'Category / Brand',
    render: (p) => (
      <span className="text-xs text-slate-600">
        {[p.categoryName, p.brandName].filter(Boolean).join(' • ') || '-'}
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

const ASSET_COLUMNS: CommonTableColumn<MonitorAssetItem>[] = [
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
        <UserLink userId={a.userId} name={a.userName} className="block text-slate-800 font-medium" />
        <p className="text-xs text-slate-400">{a.userEmail || '-'}</p>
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
      <div className="space-y-1">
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
        {a.warrantyEndDate ? (
          <p className="text-[11px] text-slate-400">
            {a.warrantyStatus === 'expired' ? 'Ended' : 'Ends'}{' '}
            {formatDate(a.warrantyEndDate)}
          </p>
        ) : null}
      </div>
    ),
  },
];

const WARRANTY_COLUMNS: CommonTableColumn<MonitorWarrantyItem>[] = [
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
        <UserLink userId={w.userId} name={w.userName} className="block text-slate-800 font-medium" />
        <p className="text-xs text-slate-400">{w.userEmail || '-'}</p>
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
        {w.daysRemaining !== undefined ? `${w.daysRemaining}d` : '-'}
      </span>
    ),
  },
];

export function MonitorPage({ kind }: { kind: MonitorKind }) {
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);

  const purchasesQuery = useQuery({
    queryKey: queryKeys.purchases({ page, limit, search, purchaseType: filter }),
    queryFn: () =>
      adminApi.listAdminPurchases({ page, limit, search, purchaseType: filter }),
    enabled: kind === 'purchases',
  });

  const assetsQuery = useQuery({
    queryKey: queryKeys.assets({ page, limit, search, warrantyStatus: filter }),
    queryFn: () =>
      adminApi.listAdminAssets({ page, limit, search, warrantyStatus: filter }),
    enabled: kind === 'assets',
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
    enabled: kind === 'warranties',
  });

  const activeQuery =
    kind === 'purchases'
      ? purchasesQuery
      : kind === 'assets'
        ? assetsQuery
        : warrantiesQuery;

  useEffect(() => {
    if (activeQuery.error) {
      toast.error(
        activeQuery.error instanceof ApiError
          ? activeQuery.error.message
          : `Failed to load ${kind} records.`,
      );
    }
  }, [activeQuery.error, kind, toast]);

  const totalPages = activeQuery.data?.totalPages ?? 1;
  const total = activeQuery.data?.total ?? 0;
  const loading = activeQuery.isPending || activeQuery.isFetching;
  const meta = META[kind];

  const Icon =
    kind === 'purchases'
      ? ShoppingBag
      : kind === 'assets'
        ? Wallet
        : ShieldCheck;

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
      <PageHeader icon={Icon} title={meta.title} subtitle={meta.subtitle} />

      <TableToolbar
        search={
          <CommonInput
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={meta.searchPlaceholder}
            leftIcon={<Search className="h-4 w-4" />}
          />
        }
      >
        <div className="w-full sm:w-auto sm:min-w-[10rem] sm:max-w-[18rem]">
          <CommonSelect
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          >
            {kind === 'purchases' ? (
              <>
                <option value="">All Channels</option>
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
          aria-label={`Refresh ${kind}`}
          className="rounded-lg border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </TableToolbar>

      {kind === 'purchases' ? (
        <CommonTable
          columns={PURCHASE_COLUMNS}
          data={purchasesQuery.data?.items ?? []}
          rowKey={(p) => p.id}
          loading={loading}
          emptyTitle={meta.emptyTitle}
          pagination={paginationConfig}
        />
      ) : kind === 'assets' ? (
        <CommonTable
          columns={ASSET_COLUMNS}
          data={assetsQuery.data?.items ?? []}
          rowKey={(a) => a.id}
          loading={loading}
          emptyTitle={meta.emptyTitle}
          pagination={paginationConfig}
        />
      ) : (
        <CommonTable
          columns={WARRANTY_COLUMNS}
          data={warrantiesQuery.data?.items ?? []}
          rowKey={(w) => w.id}
          loading={loading}
          emptyTitle={meta.emptyTitle}
          pagination={paginationConfig}
        />
      )}
    </div>
  );
}
