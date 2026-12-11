import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface Crumb {
  label: string;
  href?: string;
}

/** Breadcrumb (PC): các cấp trước là liên kết, cấp cuối là trang hiện tại (aria-current). */
export function Breadcrumb({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Đường dẫn trang" className={cn('min-w-0', className)}>
      <ol className="flex min-w-0 items-center gap-2 text-text-muted">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${c.label}-${i}`} className={cn('flex items-center gap-2', last && 'min-w-0')}>
              {i > 0 && <ChevronRight aria-hidden className="size-4 shrink-0" />}
              {last || !c.href ? (
                <span aria-current={last ? 'page' : undefined} className={cn('truncate', last && 'font-semibold text-text')}>
                  {c.label}
                </span>
              ) : (
                <Link href={c.href} className="whitespace-nowrap hover:text-text">
                  {c.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
