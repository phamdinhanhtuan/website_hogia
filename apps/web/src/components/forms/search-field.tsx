'use client';

import { useId, useRef, type InputHTMLAttributes } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Ô tìm kiếm có icon và nút xóa nhanh (vùng chạm theo token; xóa xong trả focus về ô nhập). */
export function SearchField({
  label,
  value,
  onValueChange,
  className,
  inputClassName,
  ...rest
}: { label: string; value: string; onValueChange: (v: string) => void; inputClassName?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'>) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-label text-text">
        {label}
      </label>
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" />
        <input
          ref={inputRef}
          id={id}
          type="search"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          {...rest}
          className={cn(
            'h-input w-full rounded-sm border border-border-strong bg-surface pr-[calc(var(--touch-min)+8px)] pl-9 text-body text-text outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-primary-500 [&::-webkit-search-cancel-button]:hidden',
            inputClassName,
          )}
        />
        {value && (
          <button
            type="button"
            aria-label="Xóa nội dung tìm"
            onClick={() => {
              onValueChange('');
              inputRef.current?.focus();
            }}
            className="absolute top-1/2 right-1 inline-flex min-h-touch min-w-touch -translate-y-1/2 items-center justify-center rounded-sm text-text-muted hover:bg-surface-muted hover:text-text"
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
