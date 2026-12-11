'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';

/**
 * Drawer bên phải (shadcn Sheet) cho xem chi tiết không rời trang: audit diff, nút truy xuất…
 * Mở bằng state (không có SheetTrigger) nên tự nhớ phần tử đang focus lúc mở và trả focus về đó khi đóng.
 */
export function Drawer({ open, onOpenChange, title, description, children, footer }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; children: ReactNode; footer?: ReactNode }) {
  const opener = useRef<HTMLElement | null>(null);
  // Layout effect chạy trước khi Radix chuyển focus vào drawer → activeElement vẫn là nút đã mở.
  useLayoutEffect(() => {
    if (open) opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-[min(640px,100vw)] flex-col gap-0 bg-surface p-0"
        onCloseAutoFocus={(e) => {
          const el = opener.current;
          if (el?.isConnected) {
            e.preventDefault();
            el.focus();
          }
        }}
      >
        <SheetHeader className="border-b border-border py-4 pr-14 pl-6">
          <SheetTitle className="text-h2">{title}</SheetTitle>
          {description && <SheetDescription className="text-caption text-text-muted">{description}</SheetDescription>}
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
        {footer && <div className="flex items-center gap-[var(--gap-buttons)] border-t border-border px-6 py-3">{footer}</div>}
      </SheetContent>
    </Sheet>
  );
}
