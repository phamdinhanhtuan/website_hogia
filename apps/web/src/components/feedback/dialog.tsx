'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { CircleCheck, Info, Lock, OctagonAlert, TriangleAlert, type LucideIcon } from 'lucide-react';
import { Button, type ButtonVariant } from '@/components/shared/button';
import { cn } from '@/lib/cn';
import { Alert } from './alert';

type Tone = 'info' | 'confirm' | 'warning' | 'danger';

const TONE: Record<Tone, { icon: LucideIcon; iconClass: string; button: ButtonVariant }> = {
  info: { icon: Info, iconClass: 'text-info', button: 'primary' },
  confirm: { icon: CircleCheck, iconClass: 'text-success', button: 'confirm' },
  warning: { icon: TriangleAlert, iconClass: 'text-warning', button: 'warning' },
  danger: { icon: OctagonAlert, iconClass: 'text-danger', button: 'danger' },
};

/**
 * Dialog xác nhận (04-button-placement §1.5): căn giữa, rộng ≤ 560px,
 * [Hủy (Ghost)] TRÁI — [Hành động đúng màu] PHẢI. Bấm ra ngoài KHÔNG đóng.
 * Esc đóng — trừ dialog nguy hiểm (07-components §Dialog).
 * Lỗi khi thực hiện hiện NGAY TRONG dialog (`error`): toast nằm dưới lớp phủ modal nên không đọc/bấm được.
 */
export function ConfirmDialog({
  open,
  tone,
  title,
  children,
  confirmLabel,
  cancelLabel = 'Hủy',
  onConfirm,
  onCancel,
  loading,
  confirmVariant,
  confirmDisabledReason,
  error,
}: {
  open: boolean;
  tone: Tone;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  /** Ghi đè màu nút hành động khi nhãn chuẩn quy định khác (VD T0: "Tiếp tục" = Primary). */
  confirmVariant?: ButtonVariant;
  /** Khóa nút hành động kèm lý do (03-buttons §3) — hiện thành dòng chữ trên hàng nút (Tablet không có hover). */
  confirmDisabledReason?: string;
  /** Lỗi của lần thực hiện gần nhất — hiện trong dialog, dialog vẫn mở để người dùng xử lý tiếp. */
  error?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const t = TONE[tone];
  const Icon = t.icon;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (tone !== 'danger' && !loading) onCancel();
      }}
      onClose={() => {
        if (!open) return; // đóng theo props — đã đồng bộ
        // Trình duyệt tự đóng (Esc lần 2 bỏ qua sự kiện cancel — CloseWatcher): dialog nguy hiểm/đang gửi mở lại, còn lại báo cho cha.
        if (tone === 'danger' || loading) ref.current?.showModal();
        else onCancel();
      }}
      className={cn(
        'm-auto w-[calc(100%-2rem)] max-w-[560px] rounded-lg bg-surface p-0 text-text shadow-dialog',
        'backdrop:bg-text/50',
      )}
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-start gap-3">
          <Icon aria-hidden className={cn('mt-0.5 size-7 shrink-0', t.iconClass)} />
          <h2 id={titleId} className="text-h2">
            {title}
          </h2>
        </div>
        <div className="text-body">{children}</div>
        {error && (
          <Alert tone="danger" title="Không thực hiện được">
            {error}
          </Alert>
        )}
        {confirmDisabledReason && (
          <p className="flex items-center justify-end gap-2 text-right text-label text-text-muted">
            <Lock aria-hidden className="size-4 shrink-0" />
            {confirmDisabledReason}
          </p>
        )}
        <div className="mt-2 flex items-center gap-[var(--gap-buttons)]">
          <Button variant="ghost" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <div className="flex-1" />
          <Button
            variant={confirmVariant ?? t.button}
            onClick={onConfirm}
            loading={loading}
            disabled={!!confirmDisabledReason}
            disabledReason={confirmDisabledReason}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
