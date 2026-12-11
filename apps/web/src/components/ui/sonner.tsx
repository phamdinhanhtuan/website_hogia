'use client';

import { CircleCheck, Info, Loader2, OctagonAlert, TriangleAlert } from 'lucide-react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

/**
 * Toast (shadcn/ui → sonner). Vị trí theo 07-components-states: Tablet trên-giữa, PC trên-phải.
 * Màu/thời gian theo loại do lib/toast.ts quyết định.
 */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      className="toaster group"
      richColors
      style={
        {
          '--normal-bg': 'var(--color-surface)',
          '--normal-text': 'var(--color-text)',
          '--normal-border': 'var(--color-border)',
          '--success-bg': 'var(--color-success-soft)',
          '--success-border': 'var(--color-success)',
          '--success-text': 'var(--color-success-soft-fg)',
          '--info-bg': 'var(--color-info-soft)',
          '--info-border': 'var(--color-info)',
          '--info-text': 'var(--color-info-soft-fg)',
          '--warning-bg': 'var(--color-warning-soft)',
          '--warning-border': 'var(--color-warning)',
          '--warning-text': 'var(--color-warning-soft-fg)',
          '--error-bg': 'var(--color-danger-soft)',
          '--error-border': 'var(--color-danger)',
          '--error-text': 'var(--color-danger-soft-fg)',
          '--border-radius': 'var(--radius-md)',
        } as React.CSSProperties
      }
      offset={{ top: 'calc(var(--topbar-h) + 12px)' }}
      customAriaLabel="Thông báo (phím tắt Alt+T)"
      icons={{
        success: <CircleCheck aria-hidden className="size-5" />,
        info: <Info aria-hidden className="size-5" />,
        warning: <TriangleAlert aria-hidden className="size-5" />,
        error: <OctagonAlert aria-hidden className="size-5" />,
        loading: <Loader2 aria-hidden className="size-5 animate-spin" />,
      }}
      toastOptions={{
        closeButtonAriaLabel: 'Đóng thông báo',
        classNames: {
          toast: 'border-2 shadow-dialog text-body font-sans',
          title: 'font-semibold',
          description: 'text-caption',
          actionButton: 'font-semibold',
          closeButton: 'bg-surface border-border text-text',
        },
      }}
      {...props}
    />
  );
}
