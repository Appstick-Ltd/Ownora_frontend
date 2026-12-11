'use client';

import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { HelpCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  CommonCheckbox,
  CommonFormField,
  CommonInput,
  CommonModal,
  CommonTable,
  CommonTextarea,
  PageHeader,
  TableToolbar,
  type CommonTableColumn,
} from '../../components/common';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { ApiError, adminApi } from '../../lib/api';
import { queryKeys } from '../../lib/queries';
import type { FaqRecord } from '../../lib/types';

export function FaqPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FaqRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FaqRecord | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sortOrder, setSortOrder] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const { data: faqs = [], isPending, refetch } = useQuery({
    queryKey: queryKeys.faqs,
    queryFn: () => adminApi.listFaqs(),
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.faqs });
    void queryClient.invalidateQueries({ queryKey: queryKeys.publicFaqs });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        question: question.trim(),
        answer: answer.trim(),
        isActive,
        ...(sortOrder.trim() !== '' ? { sortOrder: Number(sortOrder) } : {}),
      };
      return editing
        ? adminApi.updateFaq(editing.id, payload)
        : adminApi.createFaq(payload);
    },
    onSuccess: (msg) => {
      toast.success(msg);
      setModalOpen(false);
      refresh();
    },
    onError: (err) => {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length > 0) {
        setErrors(err.fieldErrors);
      } else {
        toast.error(err instanceof ApiError ? err.message : 'Failed to save FAQ.');
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteFaq(id),
    onSuccess: (msg) => {
      toast.success(msg);
      setDeleteTarget(null);
      refresh();
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete FAQ.'),
  });

  const openCreate = () => {
    setEditing(null);
    setQuestion('');
    setAnswer('');
    setSortOrder('');
    setIsActive(true);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (faq: FaqRecord) => {
    setEditing(faq);
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setSortOrder(String(faq.sortOrder));
    setIsActive(faq.isActive);
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!question.trim()) next.question = 'Question is required.';
    if (!answer.trim()) next.answer = 'Answer is required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    saveMutation.mutate();
  };

  const columns: CommonTableColumn<FaqRecord>[] = [
    {
      key: 'order',
      header: 'Order',
      render: (f) => (
        <span className="tabular-nums text-slate-500">{f.sortOrder}</span>
      ),
    },
    {
      key: 'question',
      header: 'Question',
      render: (f) => (
        <div className="max-w-xl">
          <p className="font-semibold text-slate-900">{f.question}</p>
          <p className="text-xs text-slate-500 truncate">{f.answer}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (f) => (
        <StatusBadge
          label={f.isActive ? 'Active' : 'Hidden'}
          tone={f.isActive ? 'emerald' : 'slate'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (f) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(f)}
            aria-label="Edit FAQ"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(f)}
            aria-label="Delete FAQ"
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
      <PageHeader
        icon={HelpCircle}
        title="FAQ"
        subtitle="Questions shown in the landing page FAQ section. Active items appear in order."
      />

      <TableToolbar>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          Refresh
        </button>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl ownora-blue-gradient px-4 py-2.5 text-xs font-semibold text-white shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add FAQ
        </button>
      </TableToolbar>

      <CommonTable
        columns={columns}
        data={faqs}
        rowKey={(f) => f.id}
        loading={isPending}
        emptyTitle="No FAQs yet"
        emptyDescription="Add your first question to show it on the landing page."
      />

      <CommonModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit FAQ' : 'Add FAQ'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <CommonFormField label="Question" required error={errors.question}>
            <CommonInput
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                setErrors((p) => ({ ...p, question: undefined }));
              }}
              invalid={Boolean(errors.question)}
            />
          </CommonFormField>

          <CommonFormField label="Answer" required error={errors.answer}>
            <CommonTextarea
              rows={5}
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                setErrors((p) => ({ ...p, answer: undefined }));
              }}
              invalid={Boolean(errors.answer)}
            />
          </CommonFormField>

          <CommonFormField
            label="Display Order"
            error={errors.sortOrder}
            hint="Lower numbers appear first. Leave empty to add at the end."
          >
            <CommonInput
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </CommonFormField>

          <CommonCheckbox
            label="Show on landing page"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />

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
              disabled={saveMutation.isPending}
              className="rounded-xl ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {saveMutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </CommonModal>

      <CommonModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete FAQ?"
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Remove <strong>{deleteTarget?.question}</strong>?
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
              disabled={deleteMutation.isPending}
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </CommonModal>
    </div>
  );
}
