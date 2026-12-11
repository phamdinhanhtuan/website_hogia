'use client';

import { ServerCrash } from 'lucide-react';
import { Button } from '@/components/shared/button';

/** Lỗi không mong muốn khi hiển thị — không làm trắng màn hình, cho phép thử lại. */
export default function GlobalRouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main data-density="touch" className="flex min-h-dvh items-center justify-center bg-bg p-6">
      <div role="alert" className="w-full max-w-[560px] rounded-lg border border-danger bg-surface p-8 shadow-card">
        <ServerCrash aria-hidden className="size-12 text-danger" />
        <h1 className="mt-4 text-h1">Đã xảy ra lỗi</h1>
        <p className="mt-2 text-text-muted">Màn hình gặp lỗi khi hiển thị. Dữ liệu chưa gửi đi không bị ghi.</p>
        {error.digest && <p className="mt-2 font-mono text-caption text-text-muted">Mã lỗi: {error.digest}</p>}
        <div className="mt-8 flex justify-end">
          <Button size="lg" onClick={reset}>
            Thử lại
          </Button>
        </div>
      </div>
    </main>
  );
}
