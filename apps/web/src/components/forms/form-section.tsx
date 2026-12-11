import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Nhóm trường trong form dài: tiêu đề + mô tả bên trái, trường bên phải (PC) / xếp dọc (hẹp). */
export function FormSection({ title, description, children, className }: { title: string; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('grid grid-cols-1 gap-4 rounded-lg border border-border bg-surface p-6 shadow-card min-[1200px]:grid-cols-[260px_minmax(0,1fr)] min-[1200px]:gap-8', className)}>
      <header>
        <h2 className="text-h2">{title}</h2>
        {description && <div className="mt-1 text-caption text-text-muted">{description}</div>}
      </header>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  );
}
