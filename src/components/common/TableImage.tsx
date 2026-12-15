'use client';

import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../ui/dialog';

interface TableImageProps {
  src?: string | null;
  alt?: string;
  sizeClass?: string;
  rounded?: 'xl' | 'full';
  preview?: boolean;
  hideWhenEmpty?: boolean;
  fallback?: React.ReactNode;
}
/** Social avatars come as tiny thumbnails (e.g. Google `=s96-c`); ask for a large version in the preview. */
function highResUrl(url: string): string {
  if (/googleusercontent\.com/.test(url)) {
    return url.replace(/=s\d+(-c)?$/, '=s1024').replace(/\/s\d+(-c)?\//, '/s1024/');
  }
  return url;
}

export function TableImage({
  src,
  alt = 'Image',
  sizeClass = 'h-14 w-14',
  rounded = 'xl',
  preview = true,
  hideWhenEmpty = false,
  fallback,
}: TableImageProps) {
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  const radius = rounded === 'full' ? 'rounded-full' : 'rounded-lg';
  const hasImage = Boolean(src) && !broken;

  if (!hasImage) {
    if (hideWhenEmpty) return null;
    return (
      <span
        aria-hidden="true"
        className={`${sizeClass} ${radius} bg-slate-100 border border-slate-200 text-slate-400 font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden`}
      >
        {fallback ?? <ImageIcon className="h-1/2 w-1/2" />}
      </span>
    );
  }

  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src!}
      alt={alt}
      onError={() => setBroken(true)}
      className={`${sizeClass} ${radius} object-cover border border-slate-200 hover:border-blue-400 transition-colors`}
    />
  );

  if (!preview) return <span className="shrink-0">{img}</span>;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View ${alt}`}
        className="shrink-0 cursor-zoom-in"
      >
        {img}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl p-3" hideCloseButton={false}>
          <DialogTitle className="sr-only">{alt}</DialogTitle>
          <DialogDescription className="sr-only">Full size preview</DialogDescription>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={highResUrl(src!)}
            alt={alt}
            onError={(e) => {
              // Fall back to the original if the large version is unavailable.
              if (e.currentTarget.src !== src) e.currentTarget.src = src!;
            }}
            className="mx-auto max-h-[80vh] max-w-full w-auto rounded-lg object-contain"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
