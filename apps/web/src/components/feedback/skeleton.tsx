import { cn } from '@/lib/cn';

/** Khối chờ tải (07-components: ưu tiên skeleton). Không nhấp nháy mạnh — chỉ đổi độ mờ nhẹ. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-md bg-disabled-bg', className)} />;
}

export function LoadingRegion({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
