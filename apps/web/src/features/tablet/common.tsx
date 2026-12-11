'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Button, buttonClasses } from '@/components/shared/button';
import { cn } from '@/lib/cn';

/** Nút Ghost "Quay lại" cực trái Action Bar (04 §1.2). Có onClick → quay lại bước trước; không → về /tablet. */
export function BackAction({ onClick, label = 'Quay lại' }: { onClick?: () => void; label?: string }) {
  if (onClick) {
    return (
      <Button variant="ghost" icon={ArrowLeft} onClick={onClick}>
        {label}
      </Button>
    );
  }
  return (
    <Link href="/tablet" className={buttonClasses('ghost', 'md')}>
      <ArrowLeft aria-hidden className="size-6" />
      {label}
    </Link>
  );
}

export function Panel({ title, actions, children, className }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('rounded-lg border border-border bg-surface p-5 shadow-card', className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title && <h2 className="text-h2">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

/** Lưới nhãn–giá trị chỉ đọc. */
export function InfoGrid({ items, cols = 3 }: { items: { label: string; value: ReactNode; mono?: boolean }[]; cols?: 2 | 3 | 4 }) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-4', cols === 2 ? 'grid-cols-2' : cols === 4 ? 'grid-cols-4' : 'grid-cols-3')}>
      {items.map((it) => (
        <div key={it.label} className="min-w-0">
          <dt className="text-caption text-text-muted">{it.label}</dt>
          <dd className={cn('text-body font-semibold break-words', it.mono && 'font-mono')}>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Thẻ danh sách Tablet: nội dung trái, nút hành động cuối bên phải cỡ sm (04 §1.3). */
export function ListCard({
  title,
  meta,
  badges,
  action,
  tone = 'neutral',
  onClick,
}: {
  title: ReactNode;
  meta?: ReactNode;
  badges?: ReactNode;
  action?: ReactNode;
  tone?: 'neutral' | 'warning' | 'danger' | 'success' | 'info';
  onClick?: () => void;
}) {
  return (
    <li
      className={cn(
        'flex items-center gap-4 rounded-lg border border-border border-l-4 bg-surface px-5 py-4 shadow-card',
        tone === 'warning' && 'border-l-alert-orange',
        tone === 'danger' && 'border-l-alert-red',
        tone === 'success' && 'border-l-success',
        tone === 'info' && 'border-l-primary-600',
        tone === 'neutral' && 'border-l-border-strong',
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-body font-semibold">{title}</p>
        {meta && <p className="mt-0.5 text-caption text-text-muted">{meta}</p>}
        {badges && <div className="mt-2 flex flex-wrap gap-2">{badges}</div>}
      </div>
      {action ?? (onClick && (
        <Button variant="secondary" size="sm" onClick={onClick}>
          Xem
          {typeof title === 'string' && <span className="sr-only"> {title}</span>}
          <ChevronRight aria-hidden className="size-5" />
        </Button>
      ))}
    </li>
  );
}

/** Số đếm lớn (T4 `5 / 20`). */
export function BigCounter({ value, total, label }: { value: number; total: number; label: string }) {
  return (
    <p className="flex items-baseline gap-2">
      <span className="sr-only">{`${label}: ${value} trên ${total}`}</span>
      <span aria-hidden className="text-display tabular text-text">{value}</span>
      <span aria-hidden className="text-h1 tabular text-text-muted">/ {total}</span>
    </p>
  );
}

/** Bước trong luồng nhiều bước (T1, T3). */
export function Steps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Các bước">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2" aria-current={i === current ? 'step' : undefined}>
          <span
            className={cn(
              'grid size-9 place-items-center rounded-full text-label',
              i < current ? 'bg-success text-text-inverse' : i === current ? 'bg-primary-600 text-text-inverse' : 'bg-surface-muted text-text',
            )}
          >
            {i + 1}
          </span>
          <span className={cn('text-label', i === current ? 'text-text' : 'text-text-muted')}>
            {s}
            {i < current && <span className="sr-only"> (đã xong)</span>}
          </span>
          {i < steps.length - 1 && <span aria-hidden className="mx-1 h-0.5 w-8 bg-border" />}
        </li>
      ))}
    </ol>
  );
}
