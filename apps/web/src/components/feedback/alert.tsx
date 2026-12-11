import type { ReactNode } from 'react';
import { CircleCheck, Info, OctagonAlert, TriangleAlert, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export type AlertTone = 'success' | 'info' | 'warning' | 'danger';

const STYLE: Record<AlertTone, { box: string; icon: LucideIcon }> = {
  success: { box: 'bg-success-soft text-success-fg border-success', icon: CircleCheck },
  info: { box: 'bg-info-soft text-info-fg border-info', icon: Info },
  warning: { box: 'bg-warning-soft text-warning-fg border-warning', icon: TriangleAlert },
  danger: { box: 'bg-danger-soft text-danger-fg border-danger', icon: OctagonAlert },
};

/** Banner/alert: luôn có icon + chữ, không chỉ dựa vào màu (01-colors §8). */
export function Alert({
  tone,
  title,
  children,
  action,
  className,
}: {
  tone: AlertTone;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const s = STYLE[tone];
  const Icon = s.icon;
  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-md border-l-4 px-4 py-3', s.box, className)}
    >
      <Icon aria-hidden className="mt-0.5 size-6 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-1">{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}
