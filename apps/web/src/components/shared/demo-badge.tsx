import { DatabaseZap, Server } from 'lucide-react';
import type { DataMode } from '@/lib/config';
import { cn } from '@/lib/cn';

/** Nhãn nhận biết nguồn dữ liệu — luôn hiển thị trên khung ứng dụng. */
export function DataModeBadge({ mode, className }: { mode: DataMode; className?: string }) {
  if (mode === 'mock') {
    return (
      <span
        className={cn('inline-flex items-center gap-1.5 rounded-full border border-warning bg-warning-soft px-3 py-1 text-label text-warning-fg whitespace-nowrap', className)}
        title="Dữ liệu mẫu cục bộ — không kết nối Backend nghiệp vụ"
      >
        <DatabaseZap aria-hidden className="size-4" />
        Dữ liệu demo
      </span>
    );
  }
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 rounded-full border border-info bg-info-soft px-3 py-1 text-label text-info-fg whitespace-nowrap', className)}
      title="Đang dùng API Backend thật"
    >
      <Server aria-hidden className="size-4" />
      API thật
    </span>
  );
}
