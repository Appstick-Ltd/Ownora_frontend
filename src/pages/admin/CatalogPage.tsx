import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Layers,
  Pencil,
  Percent,
  Plus,
  RefreshCw,
  Tag,
  Trash2,
} from 'lucide-react';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import type { CatalogItem } from '../../lib/types';

type CatalogKind = 'categories' | 'brands' | 'taxes';

export function CatalogPage() {
  const toast = useToast();

  const [kind, setKind] = useState<CatalogKind>('categories');
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [rate, setRate] = useState('15');
  const [isDefault, setIsDefault] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CatalogItem | null>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listAdminCatalog(kind, {
        limit: 50,
        search,
      });
      setItems(res.items);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to load catalog presets.',
      );
    } finally {
      setLoading(false);
    }
  }, [kind, search, toast]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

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

  const handleSave = async (e: FormEvent) => {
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

    setSaving(true);
    try {
      const msg = editingItem
        ? await adminApi.updateAdminCatalogItem(kind, editingItem.id, payload)
        : await adminApi.createAdminCatalogItem(kind, payload);
      toast.success(msg);
      setModalOpen(false);
      await loadCatalog();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const msg = await adminApi.deleteAdminCatalogItem(kind, deleteTarget.id);
      toast.success(msg);
      setDeleteTarget(null);
      await loadCatalog();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete item.');
    } finally {
      setSaving(false);
    }
  };

  const singular =
    kind === 'categories' ? 'Category' : kind === 'brands' ? 'Brand' : 'Tax / VAT';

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
          className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2.5 text-xs font-semibold text-white shadow-sm cursor-pointer"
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
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                kind === t.key
                  ? 'bg-slate-950 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 flex-1 sm:flex-initial">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${kind}...`}
            className="w-full sm:w-64 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500"
          />
          <button
            type="button"
            onClick={loadCatalog}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Grid List */}
      <div className="ownora-card overflow-hidden">
        {loading && items.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading {kind}...
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No {kind} presets found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Name</th>
                  {kind === 'taxes' ? (
                    <th className="py-3.5 px-4">Rate</th>
                  ) : null}
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Scope</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5 font-semibold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span>{item.name}</span>
                        {item.isDefault ? (
                          <StatusBadge label="Default" tone="purple" />
                        ) : null}
                      </div>
                    </td>
                    {kind === 'taxes' ? (
                      <td className="py-3.5 px-4 font-bold text-blue-700 tabular-nums">
                        {item.rate ?? 0}%
                      </td>
                    ) : null}
                    <td className="py-3.5 px-4 text-xs text-slate-500 max-w-xs truncate">
                      {item.description || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge
                        label={item.isGlobal !== false ? 'Global' : 'User'}
                        tone={item.isGlobal !== false ? 'blue' : 'slate'}
                      />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge
                        label={item.isActive ? 'Active' : 'Inactive'}
                        tone={item.isActive ? 'emerald' : 'red'}
                      />
                    </td>
                    <td className="py-3.5 px-5 text-right">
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `Edit ${singular}` : `Add Global ${singular}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Name *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          {kind === 'taxes' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rate (%) *
              </label>
              <input
                type="number"
                required
                min={0}
                max={100}
                step="0.01"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Image URL (Optional)
              </label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex items-center gap-5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded text-blue-600"
              />
              Active
            </label>
            {kind === 'taxes' ? (
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="rounded text-blue-600"
                />
                Default Tax
              </label>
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
      </Modal>

      {/* Delete Confirm */}
      <Modal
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
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleDelete}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              {saving ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
