'use client';

import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** DatePicker dùng input date gốc của trình duyệt (bàn phím + lịch hệ điều hành, hỗ trợ trợ năng sẵn). */
export function DateField({ label, className, ...rest }: { label: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const id = useId();
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-label text-text">
        {label}
      </label>
      <input
        id={id}
        type="date"
        {...rest}
        className="h-input rounded-sm border border-border-strong bg-surface px-3 text-body text-text outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-primary-500"
      />
    </div>
  );
}
