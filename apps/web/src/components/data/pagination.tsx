'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/cn';

/** Phân trang dưới phải, chọn cỡ trang 20/50/100 (06-screens-pc "Bảng dữ liệu chuẩn"). */
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [20, 50, 100],
  className,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn = 'inline-flex size-9 [[data-density=touch]_&]:size-12 items-center justify-center rounded-sm border border-border-strong bg-surface hover:bg-surface-muted disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text';
  return (
    <nav aria-label="Phân trang" className={cn('flex items-center justify-end gap-4 text-body', className)}>
      <span className="text-text-muted tabular">
        {from}–{to} / {total}
      </span>
      <label className="flex items-center gap-2 text-text-muted">
        Hiển thị
        <Select value={String(pageSize)} onValueChange={(v) => onPageSizeChange(Number(v))}>
          <SelectTrigger aria-label="Số dòng mỗi trang" className="!h-9 w-20 rounded-sm border-border-strong bg-surface text-body text-text">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pageSizeOptions.map((s) => (
              <SelectItem key={s} value={String(s)} className="text-body">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <div className="flex items-center gap-1">
        <button type="button" className={btn} onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Trang trước">
          <ChevronLeft aria-hidden className="size-4" />
        </button>
        <span className="min-w-16 text-center tabular" aria-live="polite">
          <span className="sr-only">Trang </span>
          {page} / {pages}
        </span>
        <button type="button" className={btn} onClick={() => onPageChange(page + 1)} disabled={page >= pages} aria-label="Trang sau">
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>
    </nav>
  );
}
