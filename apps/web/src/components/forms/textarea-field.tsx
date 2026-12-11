'use client';

import { useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** Ô nhiều dòng có nhãn, đếm ký tự (VD lý do ngoại lệ `0/20` — BR-FEFO-03). */
export function TextareaField({
  label,
  required,
  minLength,
  countTrimmed = true,
  error,
  hint,
  className,
  value,
  ...rest
}: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value'> & {
  label: string;
  value: string;
  minLength?: number;
  countTrimmed?: boolean;
  error?: string;
  hint?: string;
}) {
  const id = useId();
  const len = countTrimmed ? value.trim().length : value.length;
  const enough = minLength === undefined || len >= minLength;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-label text-text">
          {label}
          {required && (
            <>
              <span aria-hidden className="ml-1 text-danger">*</span>
              <span className="sr-only"> (Bắt buộc)</span>
            </>
          )}
        </label>
        {minLength !== undefined && (
          <span aria-live="polite" className={cn('tabular text-label', enough ? 'text-success' : 'text-text-muted')}>
            {len}/{minLength}
          </span>
        )}
      </div>
      <textarea
        id={id}
        value={value}
        aria-invalid={!!error || undefined}
        aria-describedby={hint || error ? `${id}-msg` : undefined}
        className={cn(
          'min-h-32 rounded-md border bg-surface px-4 py-3 text-body text-text outline-none',
          'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
          error ? 'border-2 border-danger' : 'border-border-strong',
        )}
        {...rest}
      />
      {(error || hint) && (
        <p id={`${id}-msg`} className={cn('text-caption', error ? 'text-label text-danger' : 'text-text-muted')}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
