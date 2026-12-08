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
  Image as ImageIcon,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  CommonCheckbox,
  CommonFormField,
  CommonInput,
  CommonModal,
  ImageUpload,
  CommonTable,
  CommonTextarea,
  TableToolbar,
  type CommonTableColumn,
} from '../../components/common';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { queryKeys } from '../../lib/queries';
import type { CatalogItem } from '../../lib/types';

export type CatalogKind = 'categories' | 'brands' | 'taxes';

const CATALOG_META: Record<
  CatalogKind,
  { title: string; subtitle: string; singular: string; icon: typeof Layers }
> = {
  categories: {
    title: 'Categories',
    subtitle: 'Manage global purchase and asset categories synced to all app users.',
    singular: 'Category',
    icon: Layers,
  },
  brands: {
    title: 'Brands',
    subtitle: 'Manage global product brands available during receipt and asset entry.',
    singular: 'Brand',
    icon: Tag,
  },
  taxes: {
    title: 'Taxes & VAT Presets',
    subtitle: 'Configure regional VAT and sales tax presets for purchase entries.',
    singular: 'Tax / VAT',
    icon: Percent,
  },
};

export function CatalogPage({ kind }: { kind: CatalogKind }) {
  const toast = useToast();
  const queryClient = useQueryClient();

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
  const [previewImage, setPreviewImage] = useState<{ src: string; name: string } | null>(null);
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    rate?: string;
    image?: string;
    description?: string;
  }>({});

  const meta = CATALOG_META[kind];
  const singular = meta.singular;
  const Icon = meta.icon;

  const catalogQuery = useQuery({
    queryKey: queryKeys.catalog(kind, { page, limit, search }),
    queryFn: () => adminApi.listAdminCatalog(kind, { page, limit, search }),
  });

  useEffect(() => {
    if (catalogQuery.error) {
      toast.error(
        catalogQuery.error instanceof ApiError
          ? catalogQuery.error.message
          : `Failed to load ${kind}.`,
      );
    }
  }, [catalogQuery.error, kind, toast]);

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
      const fields = err instanceof ApiError ? err.fieldErrors : {};
      const mapped = {
        name: fields.name,
        rate: fields.rate,
        image: fields.image,
        description: fields.description,
      };
      setFormErrors(mapped);
      // Only fall back to a toast when the API gave no field-level error.
      if (!Object.values(mapped).some(Boolean)) {
        toast.error(err instanceof ApiError ? err.message : 'Failed to save item.');
      }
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
    setFormErrors({});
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
    setFormErrors({});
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
    // No client-side blocking: the payload goes straight to the API and any
    // validation errors it returns are shown under the matching field.
    setFormErrors({});

    const payload: Record<string, unknown> = {
      name: name.trim(),
      isActive,
      ...(description.trim() ? { description: description.trim() } : {}),
    };

    if (kind === 'taxes') {
      payload.rate = rate.trim() === '' ? undefined : Number(rate);
      payload.isDefault = isDefault;
    } else if (image.trim()) {
      payload.image = image.trim();
    } else if (editingItem?.image) {
      // Image was removed while editing.
      payload.image = null;
    }

    saveMutation.mutate(payload);
  };

  const columns: CommonTableColumn<CatalogItem>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (item) => (
        <div className="flex items-center gap-3 font-semibold text-slate-900">
          {item.image ? (
            <button
              type="button"
              onClick={() => setPreviewImage({ src: item.image!, name: item.name })}
              aria-label={`View ${item.name} image`}
              className="shrink-0 cursor-zoom-in"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-20 w-20 rounded-xl object-cover border border-slate-200 hover:border-blue-400 transition-colors"
              />
            </button>
          ) : kind !== 'taxes' ? (
            <span
              aria-hidden="true"
              className="h-20 w-20 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center shrink-0"
            >
              <ImageIcon className="h-7 w-7" />
            </span>
          ) : null}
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
          {item.description || '-'}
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
            aria-label={`Edit ${item.name}`}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(item)}
            aria-label={`Delete ${item.name}`}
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
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 flex items-center justify-center shrink-0">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
            {meta.title}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{meta.subtitle}</p>
        </div>
      </div>

      <TableToolbar
        search={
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
        }
      >
        <button
          type="button"
          onClick={() => void catalogQuery.refetch()}
          aria-label={`Refresh ${kind}`}
          className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2.5 text-xs font-semibold text-white shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add {singular}
        </button>
      </TableToolbar>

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
        <form onSubmit={handleSave} noValidate className="space-y-4">
          {kind !== 'taxes' ? (
            <CommonFormField label="Image (Optional)">
              <ImageUpload
                value={image}
                error={formErrors.image}
                onChange={(url) => {
                  setImage(url);
                  setFormErrors((p) => ({ ...p, image: undefined }));
                }}
                onDeleted={async () => {
                  if (editingItem && image === editingItem.image) {
                    await adminApi.updateAdminCatalogItem(kind, editingItem.id, {
                      image: null,
                    });
                    setEditingItem({ ...editingItem, image: undefined });
                    await queryClient.invalidateQueries({ queryKey: ['admin', 'catalog'] });
                  }
                }}
              />
            </CommonFormField>
          ) : null}

          <CommonFormField label="Name" required error={formErrors.name}>
            <CommonInput
              type="text"
              invalid={Boolean(formErrors.name)}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setFormErrors((p) => ({ ...p, name: undefined }));
              }}
            />
          </CommonFormField>

          {kind === 'taxes' ? (
            <CommonFormField label="Rate (%)" required error={formErrors.rate}>
              <CommonInput
                type="number"
                invalid={Boolean(formErrors.rate)}
                min={0}
                max={100}
                step="0.01"
                value={rate}
                onChange={(e) => {
                  setRate(e.target.value);
                  setFormErrors((p) => ({ ...p, rate: undefined }));
                }}
              />
            </CommonFormField>
          ) : null}

          <CommonFormField label="Description" error={formErrors.description}>
            <CommonTextarea
              rows={2}
              invalid={Boolean(formErrors.description)}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setFormErrors((p) => ({ ...p, description: undefined }));
              }}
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

      {/* Image preview */}
      <Dialog
        open={Boolean(previewImage)}
        onOpenChange={(open) => {
          if (!open) setPreviewImage(null);
        }}
      >
        <DialogContent className="max-w-2xl p-3" hideCloseButton={false}>
          <DialogTitle className="sr-only">{previewImage?.name ?? 'Image preview'}</DialogTitle>
          <DialogDescription className="sr-only">Full size preview</DialogDescription>
          {previewImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewImage.src}
              alt={previewImage.name}
              className="max-h-[80vh] w-full rounded-xl object-contain"
            />
          ) : null}
        </DialogContent>
      </Dialog>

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
