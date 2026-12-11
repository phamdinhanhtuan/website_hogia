/**
 * Kiểu dữ liệu nghiệp vụ phía giao diện. Tên trường camelCase theo docs/05 §1,
 * khối lượng là số nguyên gram (BR-WGT-01), ngày dạng YYYY-MM-DD.
 * Enum trạng thái khớp apps/api/src/common/enums/index.ts.
 */
import type { Role } from './auth';
import type { BagStatus, LotStatus } from './inventory';

export enum ReceiptStatus {
  DRAFT = 'DRAFT',
  PORT_CONFIRMED = 'PORT_CONFIRMED',
  WAREHOUSE_CONFIRMED = 'WAREHOUSE_CONFIRMED',
  DISCREPANCY_REPORTED = 'DISCREPANCY_REPORTED',
}

export enum BatchStatus {
  PLANNED = 'PLANNED',
  DISPENSING = 'DISPENSING',
  DISPENSED = 'DISPENSED',
  SUB_PROCESS = 'SUB_PROCESS',
  PACKAGING = 'PACKAGING',
  COMPLETED = 'COMPLETED',
}

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  STATE_CHANGE = 'STATE_CHANGE',
  OVERRIDE = 'OVERRIDE',
}

/** Loại ảnh chứng từ trong 1 phiên kiểm tra (BR-RCV-01). */
export type DocImageKind = 'VAN_DON' | 'PACKING_LIST' | 'TEM_BAO_BI' | 'HIEN_TRANG';

export interface DocImage {
  id: string;
  kind: DocImageKind;
  fileName: string;
  /** Kích thước sau nén (byte) — BR-RCV-01 ≤1920px, JPEG 0.8 */
  sizeBytes: number;
  width: number;
  height: number;
  /** Ảnh chụp trong phiên hiện tại (object URL, không lưu sang tab khác) */
  previewUrl?: string;
}

/** Trường OCR theo schema BR-RCV-02 */
export type OcrField = 'lotCode' | 'materialName' | 'bagCount' | 'packagingSpec' | 'mfgDate' | 'expDate';

export interface OcrValue {
  value: string;
  confidence: number;
}

export interface Receipt {
  code: string;
  container: string;
  port: string;
  supplier: string;
  createdBy: string;
  createdAt: string;
  status: ReceiptStatus;
  images: DocImage[];
  /** Kết quả OCR (raw_ocr_json đã chuẩn hóa) */
  ocr: Record<OcrField, OcrValue> | null;
  /** Thông tin đã đối soát/nhập tay (đóng băng sau khi chốt lớp 1 — BR-RCV-06) */
  confirmed: Record<OcrField, string> | null;
  /** Khối lượng 1 bao theo quy cách (gram) */
  bagWeightG: number;
  portConfirmedAt?: string;
  portConfirmedBy?: string;
  warehouseConfirmedAt?: string;
  warehouseConfirmedBy?: string;
  actualBagCount?: number;
  discrepancyNote?: string;
  lotCode?: string;
}

export interface Bag {
  id: string;
  lotCode: string;
  seq: number;
  total: number;
  qr: string;
  status: BagStatus;
  initialG: number;
  remainingG: number;
  isOpened: boolean;
  location: string;
  expDate: string;
  labelPhoto?: boolean;
}

export interface Lot {
  lotCode: string;
  materialName: string;
  supplier: string;
  packagingSpec: string;
  bagCount: number;
  bagWeightG: number;
  mfgDate: string;
  expDate: string;
  status: LotStatus;
  receiptCode: string;
  createdAt: string;
  /** Đã bóc tách thành bao (BR-QR-01) */
  split: boolean;
  labelsPrintedAt?: string;
  /** Lý do thiếu bao khi Thủ kho 2 hoàn tất kiểm chéo chưa đủ (BR-QR-04) */
  crossCheckNote?: string;
  quarantineSince?: string;
  qcDecidedAt?: string;
  qcDecidedBy?: string;
  qcNote?: string;
}

export type OverrideStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface OverrideRequest {
  id: string;
  orderCode: string;
  batchNo: number;
  materialName: string;
  lotCode: string;
  pickedBagQr: string;
  expectedBagQr: string;
  violation: string;
  reason: string;
  requestedBy: string;
  requestedAt: string;
  status: OverrideStatus;
  decidedBy?: string;
  decidedAt?: string;
  decisionNote?: string;
}

export interface BomItem {
  materialName: string;
  standardG: number;
  minG: number;
  maxG: number;
}

export interface BagUsage {
  bagQr: string;
  lotCode: string;
  takeG: number;
}

export interface DispensingItem extends BomItem {
  actualG?: number;
  usages: BagUsage[];
  weighedAt?: string;
  weighedBy?: string;
}

export interface Batch {
  no: number;
  status: BatchStatus;
  items: DispensingItem[];
  fgLotCode?: string;
  completedAt?: string;
}

export type OrderStatus = 'DRAFT' | 'RELEASED' | 'COMPLETED';

export interface ProductionOrder {
  code: string;
  productName: string;
  status: OrderStatus;
  batchCount: number;
  bom: BomItem[];
  batches: Batch[];
  createdBy: string;
  createdAt: string;
  releasedAt?: string;
}

/** Ghi nhận xuất kho 1 bao cho lệnh SX (T7) */
export interface IssueRecord {
  id: string;
  orderCode: string;
  batchNo: number;
  materialName: string;
  bagQr: string;
  by: string;
  at: string;
  overrideId?: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  username: string;
  fullName: string;
  role: Role;
  action: AuditAction;
  entity: string;
  entityId: string;
  summary: string;
  before?: Record<string, string | number | boolean | null>;
  after?: Record<string, string | number | boolean | null>;
  ip: string;
  device: string;
}

export interface ApiKeyRecord {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  createdBy: string;
  revokedAt?: string;
}
