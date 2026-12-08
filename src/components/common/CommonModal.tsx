'use client';

import type { ReactNode } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export interface CommonModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
  drawer?: boolean;
}

export function CommonModal({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  maxWidth = 'max-w-lg',
  drawer = false,
}: CommonModalProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        drawer={drawer}
        className={cn(
          'p-0 flex flex-col overflow-hidden',
          drawer ? 'h-full max-h-screen' : 'max-h-[90vh]',
          maxWidth,
        )}
      >
        <DialogHeader
          className={cn(
            'px-6 border-b border-slate-100 shrink-0 pr-12',
            drawer ? 'py-5' : 'py-4',
          )}
        >
          <DialogTitle className="truncate">{title}</DialogTitle>
          {subtitle ? (
            <DialogDescription className="mt-0.5">{subtitle}</DialogDescription>
          ) : (
            <DialogDescription className="sr-only">{title}</DialogDescription>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer ? (
          <DialogFooter className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 shrink-0">
            {footer}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
