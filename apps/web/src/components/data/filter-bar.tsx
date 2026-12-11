import type { FormEvent, ReactNode } from 'react';
import { Button } from '@/components/shared/button';

/** Hàng lọc trên bảng: các trường bên trái, `[Xóa lọc (G)] [Áp dụng (P sm)]` cuối bên phải (04 §2.2). */
export function FilterBar({ children, onApply, onClear, dirty }: { children: ReactNode; onApply: () => void; onClear: () => void; dirty?: boolean }) {
  return (
    <form
      role="search"
      aria-label="Bộ lọc"
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onApply();
      }}
      className="mb-4 flex flex-wrap items-end gap-4 rounded-lg border border-border bg-surface p-4 shadow-card"
    >
      {children}
      <div className="ml-auto flex items-center gap-[var(--gap-buttons)]">
        <Button type="button" variant="ghost" size="sm" onClick={onClear} disabled={dirty === false} disabledReason={dirty === false ? 'Chưa có điều kiện lọc' : undefined}>
          Xóa lọc
        </Button>
        <Button type="submit" variant="primary" size="sm">
          Áp dụng
        </Button>
      </div>
    </form>
  );
}
