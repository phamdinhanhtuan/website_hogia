/** Nhãn tiếng Việt cho enum trạng thái (dùng ở chỗ hiển thị chữ thuần: truy xuất, CSV). Huy hiệu màu: components/shared/status-badge. */
import { BagStatus, LotStatus } from '@/types/inventory';
import { BatchStatus } from '@/types/wms';

export const LOT_STATUS_TEXT: Record<LotStatus, string> = {
  [LotStatus.CREATED]: 'Chờ bóc tách',
  [LotStatus.PENDING_APPROVAL]: 'Chờ duyệt biệt trữ',
  [LotStatus.QUARANTINE]: 'Biệt trữ — Tem Vàng',
  [LotStatus.AVAILABLE]: 'QC Đạt — Tem Xanh',
  [LotStatus.REJECTED]: 'QC Không đạt — Tem Đỏ',
};

export const BAG_STATUS_TEXT: Record<BagStatus, string> = {
  [BagStatus.CREATED]: 'Mới tạo',
  [BagStatus.LABELED]: 'Đã dán tem',
  [BagStatus.CROSS_CHECKED]: 'Đã kiểm chéo',
  [BagStatus.QUARANTINE]: 'Biệt trữ',
  [BagStatus.AVAILABLE]: 'Đạt',
  [BagStatus.IN_USE]: 'Dùng dở',
  [BagStatus.CONSUMED]: 'Đã dùng hết',
  [BagStatus.EXPIRED]: 'Hết hạn',
  [BagStatus.REJECTED]: 'Không đạt',
  [BagStatus.DAMAGED]: 'Bao hỏng',
};

export const BATCH_STATUS_TEXT: Record<BatchStatus, string> = {
  [BatchStatus.PLANNED]: 'Chưa bắt đầu',
  [BatchStatus.DISPENSING]: 'Đang cân pha chế',
  [BatchStatus.DISPENSED]: 'Đã cân xong',
  [BatchStatus.SUB_PROCESS]: 'Khâu phụ',
  [BatchStatus.PACKAGING]: 'Đóng gói',
  [BatchStatus.COMPLETED]: 'Hoàn tất',
};
