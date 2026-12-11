'use client';

import { ServerOff } from 'lucide-react';
import { Alert } from '@/components/feedback/alert';
import { EmptyState } from '@/components/feedback/state-panels';
import { DEMO_ALLOWED } from '@/lib/config';

/**
 * Chế độ "API thật" cho màn mà Backend chưa có endpoint: nói rõ endpoint còn thiếu,
 * KHÔNG hiển thị dữ liệu demo như dữ liệu thật.
 */
export function ApiPendingNotice({ endpoints }: { endpoints: string[] }) {
  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-4 py-6">
      <Alert tone="info" title="Backend chưa có API cho màn này">
        Chế độ API thật chỉ hiển thị dữ liệu từ Backend. Các endpoint dưới đây đã có trong thiết kế (docs/05 §5) nhưng chưa được lập trình ở
        apps/api.{DEMO_ALLOWED && ' Chuyển sang “Dữ liệu demo” ở màn đăng nhập để xem luồng thao tác.'}
      </Alert>
      <EmptyState
        icon={ServerOff}
        title="Chưa có dữ liệu từ Backend"
        description={
          <span className="font-mono text-caption">
            {endpoints.map((e) => (
              <span key={e} className="block">
                {e}
              </span>
            ))}
          </span>
        }
      />
    </div>
  );
}
