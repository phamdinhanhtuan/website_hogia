'use client';

import type { ReactNode } from 'react';
import { Inbox, RefreshCw, WifiOff, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/shared/button';
import { cn } from '@/lib/cn';

/** Trạng thái rỗng: icon + 1 câu + hành động đề xuất (07-components). */
export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border-strong bg-surface px-6 py-12 text-center', className)}>
      <Icon aria-hidden className="size-12 text-text-muted" />
      <p className="text-h2">{title}</p>
      {description && <div className="max-w-xl text-text-muted">{description}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Lỗi tải dữ liệu: banner danger + [Thử lại (P)] (07-components). */
export function ErrorState({
  title = 'Không tải được dữ liệu',
  message,
  onRetry,
  retrying,
  className,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}) {
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center gap-3 rounded-lg border border-danger bg-danger-soft px-6 py-12 text-center text-danger-fg', className)}>
      <WifiOff aria-hidden className="size-12" />
      <p className="text-h2">{title}</p>
      <p className="max-w-xl">{message}</p>
      {onRetry && (
        <Button variant="primary" icon={RefreshCw} onClick={onRetry} loading={retrying} className="mt-2">
          Thử lại
        </Button>
      )}
    </div>
  );
}
