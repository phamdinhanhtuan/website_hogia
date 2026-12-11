'use client';

import { useId, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { RadioGroup } from 'radix-ui';
import { cn } from '@/lib/cn';

export interface SegmentOption<T extends string> {
  value: T;
  label: ReactNode;
  icon?: LucideIcon;
}

/**
 * Chọn 1 trong vài lựa chọn dạng nút liền (segmented). Chuẩn ARIA radiogroup qua Radix:
 * 1 điểm dừng Tab, phím mũi tên đổi lựa chọn, có tên nhóm (nhãn hiện hoặc `hideLabel` → chỉ cho trình đọc màn hình).
 */
export function SegmentedControl<T extends string>({
  label,
  hideLabel,
  value,
  onValueChange,
  options,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  value: T;
  onValueChange: (v: T) => void;
  options: readonly SegmentOption<T>[];
  className?: string;
}) {
  const labelId = useId();
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <span id={labelId} className={cn('text-label text-text', hideLabel && 'sr-only')}>
        {label}
      </span>
      <RadioGroup.Root
        aria-labelledby={labelId}
        orientation="horizontal"
        value={value}
        onValueChange={(v) => {
          const picked = options.find((o) => o.value === v);
          if (picked) onValueChange(picked.value);
        }}
        className="inline-flex w-fit"
      >
        {options.map((o) => (
          <RadioGroup.Item
            key={o.value}
            value={o.value}
            className={cn(
              'relative inline-flex h-input items-center justify-center gap-2 border border-border-strong bg-surface px-4 text-label text-text focus-visible:z-10 data-[state=unchecked]:hover:bg-surface-muted',
              // *-of-type: trong <form>, Radix chèn input ẩn cạnh mỗi nút → :first/:last-child không còn đúng
              'not-first-of-type:-ml-px first-of-type:rounded-l-sm last-of-type:rounded-r-sm',
              'data-[state=checked]:z-[1] data-[state=checked]:border-primary-600 data-[state=checked]:bg-primary-600 data-[state=checked]:text-text-inverse',
            )}
          >
            {o.icon && <o.icon aria-hidden className="size-5 shrink-0" />}
            {o.label}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
