'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Layers,
  Pencil,
  Percent,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  CommonCheckbox,
  CommonFormField,
  CommonInput,
  CommonModal,
  CommonTable,
  CommonTextarea,
  type CommonTableColumn,
} from '../../components/common';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { queryKeys } from '../../lib/queries';
import type { CatalogItem } from '../../lib/types';

type CatalogKind = 'categories' | 'brands' | 'taxes';

export function CatalogPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [kind, setKind] = useState<CatalogKind>('categories');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [rate, setRate] = useState('15');
  const [isDefault, setIsDefault] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<CatalogItem | null>(null);

  const catalogQuery = useQuery({
    queryKey: queryKeys.catalog(kind, { page, limit, search }),
    queryFn: () => adminApi.listAdminCatalog(kind, { page, limit, search }),
  });

  useEffect(() => {
    if (catalogQuery.error) {
      toast.error(
        catalogQuery.error instanceof ApiError
          ? catalogQuery.error.message
          : 'Failed to load catalog presets.',
      );
    }
  }, [catalogQuery.error, toast]);

  const saveMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editingItem
        ? adminApi.updateAdminCatalogItem(kind, editingItem.id, payload)
        : adminApi.createAdminCatalogItem(kind, payload),
    onSuccess: async (msg) => {
      toast.success(msg);
      setModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'catalog'] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save item.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteAdminCatalogItem(kind, id),
    onSuccess: async (msg) => {
      toast.success(msg);
      setDeleteTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'catalog'] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to delete item.',
      );
    },
  });

  const items = catalogQuery.data?.items ?? [];
  const totalPages = catalogQuery.data?.totalPages ?? 1;
  const total = catalogQuery.data?.total ?? 0;
  const loading = catalogQuery.isPending || catalogQuery.isFetching;
  const saving = saveMutation.isPending || deleteMutation.isPending;

  const openCreateModal = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setImage('');
    setRate('15');
    setIsDefault(false);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEditModal = (item: CatalogItem) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description || '');
    setImage(item.image || '');
    setRate(item.rate !== undefined ? String(item.rate) : '0');
    setIsDefault(Boolean(item.isDefault));
    setIsActive(item.isActive);
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }

    const payload: Record<string, unknown> = {
      name: name.trim(),
      isActive,
      ...(description.trim() ? { description: description.trim() } : {}),
    };

    if (kind === 'taxes') {
      const numRate = Number(rate);
      if (Number.isNaN(numRate) || numRate < 0 || numRate > 100) {
        toast.error('Tax rate must be between 0 and 100.');
        return;
      }
      payload.rate = numRate;
      payload.isDefault = isDefault;
    } else if (image.trim()) {
      payload.image = image.trim();
    }

    saveMutation.mutate(payload);
  };

  const singular =
    kind === 'categories' ? 'Category' : kind === 'brands' ? 'Brand' : 'Tax / VAT';

  const columns: CommonTableColumn<CatalogItem>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (item) => (
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <span>{item.name}</span>
          {item.isDefault ? <StatusBadge label="Default" tone="purple" /> : null}
        </div>
      ),
    },
    ...(kind === 'taxes'
      ? [
          {
            key: 'rate',
            header: 'Rate',
            render: (item: CatalogItem) => (
              <span className="font-bold text-blue-700 tabular-nums">
                {item.rate ?? 0}%
              </span>
            ),
          },
        ]
      : []),
    {
      key: 'description',
      header: 'Description',
      render: (item) => (
        <span className="text-xs text-slate-500 block max-w-xs truncate">
          {item.description || '—'}
        </span>
      ),
    },
    {
      key: 'scope',
      header: 'Scope',
      render: (item) => (
        <StatusBadge
          label={item.isGlobal !== false ? 'Global' : 'User'}
          tone={item.isGlobal !== false ? 'blue' : 'slate'}
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <StatusBadge
          label={item.isActive ? 'Active' : 'Inactive'}
          tone={item.isActive ? 'emerald' : 'red'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEditModal(item)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(item)}
            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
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
            Global Catalog Presets
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage platform default categories, brands, and VAT rates synced to app users.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2.5 text-xs font-semibold text-white shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add {singular}
        </button>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-2xl bg-white border border-slate-200 p-1 shadow-xs">
          {[
            { key: 'categories', label: 'Categories', icon: Layers },
            { key: 'brands', label: 'Brands', icon: Tag },
            { key: 'taxes', label: 'Taxes / VAT', icon: Percent },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setKind(t.key as CatalogKind);
                setSearch('');
                setPage(1);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                kind === t.key
                  ? 'bg-[#0162FD] text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 flex-1 sm:flex-initial">
          <div className="w-full sm:w-64">
            <CommonInput
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={`Search ${kind}...`}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <button
            type="button"
            onClick={() => void catalogQuery.refetch()}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Common Table with Pagination */}
      <CommonTable
        columns={columns}
        data={items}
        rowKey={(item) => item.id}
        loading={loading}
        emptyTitle={`No ${kind} presets found`}
        emptyDescription={`Add a global ${singular.toLowerCase()} preset to see it here.`}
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

      {/* Create/Edit Common Modal */}
      <CommonModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `Edit ${singular}` : `Add Global ${singular}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <CommonFormField label="Name" required>
            <CommonInput
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </CommonFormField>

          {kind === 'taxes' ? (
            <CommonFormField label="Rate (%)" required>
              <CommonInput
                type="number"
                required
                min={0}
                max={100}
                step="0.01"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
              />
            </CommonFormField>
          ) : (
            <CommonFormField label="Image URL (Optional)">
              <CommonInput
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://..."
              />
            </CommonFormField>
          )}

          <CommonFormField label="Description">
            <CommonTextarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </CommonFormField>

          <div className="flex items-center gap-5 pt-1">
            <CommonCheckbox
              label="Active"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            {kind === 'taxes' ? (
              <CommonCheckbox
                label="Default Tax"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
              />
            ) : null}
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </CommonModal>

      {/* Delete Confirm */}
      <CommonModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Delete ${singular}?`}
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Remove global preset <strong>{deleteTarget?.name}</strong>?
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
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              {saving ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </CommonModal>
    </div>
  );
}
