/**
 * Tổng quan tồn kho (P1). Backend CHƯA có GET /dashboard/inventory (docs/05 §5 mới là khung) → chỉ có bản demo.
 * Không tạo API giả: ở chế độ "api" service báo rõ "chưa có endpoint".
 */
import type { DataMode } from '@/lib/config';
import { summarize } from '@/features/inventory/inventory-model';
import { DEMO_TODAY } from '@/mocks/demo-db';
import type { InventorySummary, MaterialLot } from '@/types/inventory';
import { ApiError } from './api-client';

export type DemoScenario = 'normal' | 'empty' | 'error';

export async function getInventorySummary(mode: DataMode, scenario: DemoScenario, lots: MaterialLot[]): Promise<InventorySummary> {
  if (mode === 'api') {
    throw new ApiError('NOT_IMPLEMENTED', 'Backend chưa có endpoint GET /dashboard/inventory (GĐ6). Chuyển sang chế độ Dữ liệu demo để xem trước.', 501);
  }
  await new Promise((r) => setTimeout(r, 500));
  if (scenario === 'error') {
    throw new ApiError('NETWORK_ERROR', 'Không tải được dữ liệu tồn kho (mô phỏng lỗi mạng).', 0);
  }
  if (scenario === 'empty') {
    return { asOfDate: DEMO_TODAY, totalRemainingG: 0, nearExpiryLots: 0, expiredLots: 0, qcOverdueLots: 0, attention: [] };
  }
  return summarize(lots);
}
