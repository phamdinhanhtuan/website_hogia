import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Thanh hành động dính đáy (04-button-placement §1.2, §3):
 *   [Ghost: Hủy/Quay lại] [Secondary…] ……… [Warning/Danger] [Primary/Confirm]
 * - `left`: Ghost cực trái + Secondary.
 * - `danger`: Warning/Danger, cách nút chính ≥ 24px (QC: truyền dangerGap="wide" ≥ 48px).
 * - `primary`: DUY NHẤT 1 nút Primary/Confirm ở cực phải.
 * - `hint`: dòng lý do khi nút chính bị khóa (03-buttons §3).
 */
export function ActionBar({
  left,
  danger,
  primary,
  hint,
  dangerGap = 'normal',
  sticky = true,
  className,
}: {
  left?: ReactNode;
  danger?: ReactNode;
  primary?: ReactNode;
  hint?: string;
  dangerGap?: 'normal' | 'wide';
  sticky?: boolean;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Thao tác"
      className={cn(
        'z-20 flex min-h-[var(--action-bar-h)] flex-col justify-center gap-2 border-t border-border bg-surface px-6 pt-4 pb-[calc(16px+env(safe-area-inset-bottom))]',
        '[[data-density=compact]_&]:pt-3 [[data-density=compact]_&]:pb-3',
        sticky && 'sticky bottom-0',
        className,
      )}
    >
      {/* Lý do khóa nút chính: dòng riêng phía trên, căn phải — không chèn ép hàng nút */}
      {hint && (
        <p className="flex items-center justify-end gap-2 text-right text-label text-text-muted">
          <Lock aria-hidden className="size-4 shrink-0" />
          {hint}
        </p>
      )}
      <div className="flex items-center gap-[var(--gap-buttons)]">
        {left && <div className="flex items-center gap-[var(--gap-buttons)]">{left}</div>}
        <div className="flex-1" />
        {(danger || primary) && (
          <div className={cn('flex items-center', dangerGap === 'wide' ? 'gap-12' : 'gap-6')}>
            {danger}
            {primary}
          </div>
        )}
      </div>
    </div>
  );
}
