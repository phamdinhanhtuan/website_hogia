import type { DemoDb } from '@/mocks/demo-db';
import { BatchStatus, type Batch, type ProductionOrder } from '@/types/wms';

/**
 * Lô pha chế đang làm: lô đầu tiên chưa hoàn tất của lệnh đã phát hành SỚM NHẤT.
 * docs/06 chưa quy định thứ tự khi nhiều lệnh phát hành cùng lúc — tạm theo thời điểm phát hành (OPEN_QUESTIONS).
 */
export function currentBatch(db: DemoDb): { order: ProductionOrder; batch: Batch } | null {
  const released = db.orders.filter((o) => o.status === 'RELEASED').sort((a, b) => (a.releasedAt ?? '').localeCompare(b.releasedAt ?? ''));
  for (const order of released) {
    const batch = order.batches.find((b) => b.status !== BatchStatus.COMPLETED && b.status !== BatchStatus.PLANNED);
    if (batch) return { order, batch };
  }
  return null;
}
