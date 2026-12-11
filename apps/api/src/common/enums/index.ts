/**
 * Enum trạng thái (state machine). Đối chiếu docs/03-database.md §4.
 * Lưu DB dạng varchar + CHECK, không dùng Postgres ENUM.
 */

export enum ReceiptStatus {
  DRAFT = 'DRAFT',
  PORT_CONFIRMED = 'PORT_CONFIRMED', // lớp 1: đóng băng
  WAREHOUSE_CONFIRMED = 'WAREHOUSE_CONFIRMED', // lớp 2: tạo lô kho
  DISCREPANCY_REPORTED = 'DISCREPANCY_REPORTED',
}

export enum LotStatus {
  CREATED = 'CREATED',
  PENDING_APPROVAL = 'PENDING_APPROVAL', // chờ Trưởng kho duyệt
  QUARANTINE = 'QUARANTINE', // Tem Vàng
  AVAILABLE = 'AVAILABLE', // Tem Xanh
  REJECTED = 'REJECTED', // Tem Đỏ
}

export enum BagStatus {
  CREATED = 'CREATED',
  LABELED = 'LABELED', // Thủ kho 1 xác nhận dán tem
  CROSS_CHECKED = 'CROSS_CHECKED', // Thủ kho 2 quét kiểm chéo
  QUARANTINE = 'QUARANTINE', // Tem Vàng, khóa xuất
  AVAILABLE = 'AVAILABLE', // Tem Xanh
  IN_USE = 'IN_USE', // bao dùng dở
  CONSUMED = 'CONSUMED',
  EXPIRED = 'EXPIRED',
  REJECTED = 'REJECTED', // Tem Đỏ, khóa vĩnh viễn
  DAMAGED = 'DAMAGED',
}

export enum QcLabel {
  VANG = 'VANG',
  XANH = 'XANH',
  DO = 'DO',
}

export enum BatchStatus {
  PLANNED = 'PLANNED',
  DISPENSING = 'DISPENSING',
  DISPENSED = 'DISPENSED', // đủ 4 NL
  SUB_PROCESS = 'SUB_PROCESS', // Khâu phụ
  PACKAGING = 'PACKAGING',
  COMPLETED = 'COMPLETED',
}

export enum SessionStatus {
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
  TIMEOUT = 'TIMEOUT',
  REPLACED = 'REPLACED',
}

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  STATE_CHANGE = 'STATE_CHANGE',
  OVERRIDE = 'OVERRIDE',
  SOFT_DELETE = 'SOFT_DELETE',
}

export enum OverrideStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}
