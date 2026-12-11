/** Trạng thái — khớp apps/api/src/common/enums/index.ts (docs/03-database §4). */
export enum LotStatus {
  CREATED = 'CREATED',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  QUARANTINE = 'QUARANTINE',
  AVAILABLE = 'AVAILABLE',
  REJECTED = 'REJECTED',
}

export enum BagStatus {
  CREATED = 'CREATED',
  LABELED = 'LABELED',
  CROSS_CHECKED = 'CROSS_CHECKED',
  QUARANTINE = 'QUARANTINE',
  AVAILABLE = 'AVAILABLE',
  IN_USE = 'IN_USE',
  CONSUMED = 'CONSUMED',
  EXPIRED = 'EXPIRED',
  REJECTED = 'REJECTED',
  DAMAGED = 'DAMAGED',
}

export type QcTagColor = 'VANG' | 'XANH' | 'DO';

/** Mức cảnh báo dashboard (01-colors §5). */
export type AlertLevel = 'red' | 'orange' | 'yellow';

export interface MaterialLot {
  lotCode: string;
  materialName: string;
  supplier: string;
  packagingSpec: string;
  bagCount: number;
  /** Tồn còn — số nguyên gram (BR-WGT-01). */
  remainingG: number;
  mfgDate: string;
  expDate: string;
  status: LotStatus;
  /** Ngày vào biệt trữ (nếu đang chờ QC). */
  quarantineSince?: string;
  /** Đang hết hạn (bao EXPIRED do cron 00:00 — BR-JOB-01). */
  expired?: boolean;
}

export interface LotAttention {
  lot: MaterialLot;
  level: AlertLevel;
  reason: string;
}

export interface InventorySummary {
  asOfDate: string;
  totalRemainingG: number;
  nearExpiryLots: number;
  expiredLots: number;
  qcOverdueLots: number;
  attention: LotAttention[];
}
