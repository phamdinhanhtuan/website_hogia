import Link from 'next/link';
import { CircleCheck, Clock, Info, OctagonAlert, TriangleAlert, type LucideIcon } from 'lucide-react';
import { buttonClasses } from '@/components/shared/button';
import { cn } from '@/lib/cn';
import type { DemoTask, TaskTone } from './derive-tasks';

const TONE: Record<TaskTone, { icon: LucideIcon; chip: string; bar: string }> = {
  neutral: { icon: Clock, chip: 'bg-surface-muted text-text border border-border', bar: 'border-l-border-strong' },
  info: { icon: Info, chip: 'bg-info-soft text-info-fg', bar: 'border-l-info' },
  success: { icon: CircleCheck, chip: 'bg-success-soft text-success-fg', bar: 'border-l-success' },
  warning: { icon: TriangleAlert, chip: 'bg-warning-soft text-warning-fg', bar: 'border-l-alert-orange' },
  danger: { icon: OctagonAlert, chip: 'bg-danger-soft text-danger-fg', bar: 'border-l-alert-red' },
};

/** Thẻ việc trên Tablet: nút hành động ở cuối bên phải thẻ, cỡ sm 48px (04 §1.3). */
export function TaskCard({ task, href }: { task: DemoTask; href: string }) {
  const t = TONE[task.tone];
  const Icon = t.icon;
  return (
    <li className={cn('flex min-h-16 items-center gap-4 rounded-lg border border-border border-l-4 bg-surface px-5 py-4 shadow-card', t.bar)}>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{task.title}</p>
        <p className="mt-0.5 text-text-muted">{task.detail}</p>
        <span className={cn('mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-label', t.chip)}>
          <Icon aria-hidden className="size-4" />
          {task.status}
        </span>
      </div>
      <Link href={href} className={buttonClasses(task.actionLabel === 'Kiểm đếm' || task.actionLabel === 'Tiếp tục' ? 'primary' : 'secondary', 'sm')}>
        {task.actionLabel}
      </Link>
    </li>
  );
}
