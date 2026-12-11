'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { cn } from '@/lib/cn';
import { notify } from '@/lib/toast';
import { demoAdmin } from '@/mocks/demo-db';

/** Khôi phục bộ dữ liệu demo ban đầu (chỉ chế độ Dữ liệu demo — không chạm dữ liệu thật). */
export function ResetDemoButton({ className, onDone }: { className?: string; onDone?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn('inline-flex items-center gap-2', className)}>
        <RotateCcw aria-hidden className="size-4" />
        Khôi phục dữ liệu demo
      </button>
      <ConfirmDialog
        open={open}
        tone="warning"
        title="Khôi phục dữ liệu demo ban đầu?"
        confirmLabel="Khôi phục"
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          demoAdmin.reset();
          setOpen(false);
          notify.success('Đã khôi phục dữ liệu demo', 'Mọi thao tác thử trước đó trên trình duyệt này đã được xóa');
          onDone?.();
        }}
      >
        Toàn bộ phiếu, lô, bao, lệnh sản xuất và audit <b>demo</b> trên trình duyệt này trở về bộ mẫu ban đầu (mọi tab cùng cập nhật). Không ảnh hưởng dữ liệu thật trên Backend.
      </ConfirmDialog>
    </>
  );
}
