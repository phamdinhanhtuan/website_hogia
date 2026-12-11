import { cn } from '@/lib/cn';

/** Thanh tiến độ có số đếm (T4 `5 / 20`, T8 lô 7/20). */
export function Progress({ value, max, label, tone = 'primary', className }: { value: number; max: number; label: string; tone?: 'primary' | 'success'; className?: string }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className="h-3 w-full overflow-hidden rounded-full bg-surface-muted"
      >
        <div className={cn('h-full rounded-full transition-[width] duration-200', tone === 'success' ? 'bg-success' : 'bg-primary-600')} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
