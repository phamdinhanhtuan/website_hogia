import { OctagonAlert, TriangleAlert, Info, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { AlertLevel } from '@/types/inventory';

/** Thang cảnh báo dashboard 3 mức (01-colors §5) — luôn có icon + chữ. */
export const ALERT_LEVEL: Record<AlertLevel, { label: string; icon: LucideIcon; iconClass: string; bar: string }> = {
  red: { label: 'Đỏ · Nghiêm trọng', icon: OctagonAlert, iconClass: 'text-alert-red', bar: 'border-l-alert-red' },
  orange: { label: 'Cam · Cần xử lý sớm', icon: TriangleAlert, iconClass: 'text-alert-orange', bar: 'border-l-alert-orange' },
  yellow: { label: 'Vàng · Lưu ý', icon: Info, iconClass: 'text-alert-yellow', bar: 'border-l-alert-yellow' },
};

export function AlertLevelLabel({ level, reason }: { level: AlertLevel; reason?: string }) {
  const a = ALERT_LEVEL[level];
  const Icon = a.icon;
  return (
    <span className="flex items-start gap-2">
      <Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', a.iconClass)} />
      <span>
        <span className="block font-semibold">{a.label}</span>
        {reason && <span className="block text-text-muted">{reason}</span>}
      </span>
    </span>
  );
}
