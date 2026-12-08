'use client';

import { useRef, useState } from 'react';
import { Eye, Loader2, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { ApiError, adminApi } from '../../lib/api';
import { cn } from '@/lib/utils';

const MAX_BYTES = 1024 * 1024; // 1 MB
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  /** Called after the file is deleted from storage, to null the DB field. */
  onDeleted?: () => Promise<void> | void;
  /** Error from the parent form (e.g. returned by the API on submit). */
  error?: string | null;
  className?: string;
}

export function ImageUpload({
  value,
  onChange,
  onDeleted,
  error: externalError,
  className,
}: ImageUploadProps) {
  const [localError, setError] = useState<string | null>(null);
  const error = localError || externalError || null;
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);

  const busy = uploading || deleting;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!ACCEPTED.includes(file.type)) {
      setError('Only JPG, PNG or WEBP images are allowed.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be 1 MB or smaller.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    setUploading(true);
    try {
      onChange(await adminApi.uploadImage(file));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await adminApi.deleteUploadedFile(value);
      // Persist `image: null` in the database right away so it never points
      // at a file that no longer exists in S3.
      await onDeleted?.();
      onChange('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete image.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(',')}
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {value ? (
        <div
          className={cn(
            'group relative h-28 w-28 overflow-hidden rounded-2xl border bg-slate-50',
            error ? 'border-red-500' : 'border-slate-200',
            className,
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Uploaded" className="h-full w-full object-cover" />
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center gap-2 bg-slate-950/55 transition-opacity',
              busy ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100',
            )}
          >
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin text-white" />
            ) : (
              <>
                <button
                  type="button"
                  aria-label="View image"
                  onClick={() => setViewOpen(true)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-700 hover:bg-white cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Delete image"
                  onClick={() => void handleDelete()}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-600 hover:bg-white cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'flex h-28 w-28 items-center justify-center rounded-2xl border border-dashed bg-slate-50 text-sm font-medium text-slate-700 transition-colors cursor-pointer',
            error
              ? 'border-red-500 bg-red-50/40'
              : 'border-slate-300 hover:border-blue-400 hover:bg-blue-50/50',
            'disabled:cursor-wait',
            className,
          )}
        >
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
          ) : (
            <span className="text-center leading-tight">
              + upload
              <span className="mt-1 block text-[10px] font-normal text-slate-400">Max 1 MB</span>
            </span>
          )}
        </button>
      )}

      {error ? (
        <p className="mt-1.5 text-[11px] font-medium text-red-600">{error}</p>
      ) : null}

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl p-3" hideCloseButton={false}>
          <DialogTitle className="sr-only">Image preview</DialogTitle>
          <DialogDescription className="sr-only">Full size preview</DialogDescription>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Preview" className="max-h-[80vh] w-full rounded-xl object-contain" />
        </DialogContent>
      </Dialog>
    </div>
  );
}
