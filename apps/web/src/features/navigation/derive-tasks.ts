/**
 * Hàng việc (Tablet) và thông báo (PC) tính từ dữ liệu demo đang có — không còn danh sách tĩnh.
 * Backend thật: GET /tasks/my (chưa có trong docs/05 — xem OPEN_QUESTIONS) và WebSocket thông báo.
 */
import { currentBatch } from '@/features/production/current-batch';
import { NEAR_EXPIRY_DAYS, QC_PENDING_WARNING_DAYS } from '@/lib/business-rules';
import { daysBetween, formatDate } from '@/lib/format';
import { hasAnyRole } from '@/lib/roles';
import { bagsOfLot, crossCheckQueue, DEMO_TODAY, isOverrideActive, qcQueue, qcWaitingDays, splitQueue, type DemoDb } from '@/mocks/demo-db';
import { Role } from '@/types/auth';
import { BagStatus, LotStatus } from '@/types/inventory';
import { BatchStatus, ReceiptStatus } from '@/types/wms';

export type TaskTone = 'neutral' | 'warning' | 'danger' | 'info' | 'success';

/** Một việc trong hàng chờ của người dùng Tablet. */
export interface DemoTask {
  id: string;
  /** slug màn Tablet xử lý việc này (features/navigation/screens.ts). */
  screen: string;
  title: string;
  detail: string;
  status: string;
  tone: TaskTone;
  /** Nhãn nút cuối thẻ — theo wireframe 05-screens-tablet. */
  actionLabel: string;
}

/** Thông báo trên chuông (PC). */
export interface DemoNotification {
  id: string;
  title: string;
  detail: string;
  at: string;
  tone: TaskTone;
  roles: Role[];
}

export function tasksFor(db: DemoDb, roles: Role[]): DemoTask[] {
  const out: DemoTask[] = [];
  const has = (...r: Role[]) => hasAnyRole(roles, r);

  if (has(Role.KIEM_HANG_CANG)) {
    for (const r of db.receipts.filter((x) => x.status === ReceiptStatus.DRAFT)) {
      out.push({ id: `rc-${r.code}`, screen: 'kiem-hang-cang', title: `Phiên kiểm hàng ${r.code}`, detail: `${r.port} · Container ${r.container} · ${r.images.length} ảnh`, status: 'Nháp — chưa chốt lớp 1', tone: 'info', actionLabel: 'Tiếp tục' });
    }
  }
  if (has(Role.THU_KHO_1, Role.THU_KHO_2)) {
    for (const r of db.receipts.filter((x) => x.status === ReceiptStatus.PORT_CONFIRMED)) {
      out.push({ id: `wc-${r.code}`, screen: 'nhap-kho', title: `${r.code} · ${r.confirmed?.materialName}`, detail: `Dự kiến ${r.confirmed?.bagCount} bao × ${r.confirmed?.packagingSpec}`, status: 'Chờ kiểm đếm lớp 2', tone: 'info', actionLabel: 'Kiểm đếm' });
    }
  }
  if (has(Role.THU_KHO_1)) {
    for (const l of splitQueue(db)) {
      out.push({ id: `sp-${l.lotCode}`, screen: 'boc-tach-in-tem', title: `${l.lotCode} · ${l.materialName}`, detail: `${l.bagCount} bao × ${l.packagingSpec}`, status: !l.split ? 'Chờ bóc tách' : l.labelsPrintedAt ? 'Chờ xác nhận dán tem' : 'Chờ in tem', tone: 'neutral', actionLabel: l.split ? 'Tiếp tục' : 'Bóc tách' });
    }
    const cur = currentBatch(db);
    if (cur) {
      const pending = cur.batch.items.filter((i) => i.actualG === undefined).length;
      out.push({
        id: `wg-${cur.order.code}-${cur.batch.no}`,
        screen: 'can-pha-che',
        title: `${cur.order.code} · lô ${cur.batch.no}/${cur.order.batchCount}`,
        detail: `${cur.order.productName} · còn ${pending}/${cur.batch.items.length} nguyên liệu`,
        status: cur.batch.status === BatchStatus.DISPENSING ? 'Đang cân pha chế' : cur.batch.status === BatchStatus.DISPENSED ? 'Chờ chuyển Khâu phụ' : 'Chờ hoàn tất đóng gói',
        tone: 'info',
        actionLabel: 'Tiếp tục',
      });
    }
    // Kết quả ngoại lệ chỉ còn là việc khi lô pha chế vẫn đang cân và NL chưa xuất đủ
    for (const o of db.overrides.filter((x) => x.status !== 'PENDING' && isOverrideActive(db, x))) {
      out.push({ id: `ov-${o.id}`, screen: 'xuat-kho', title: `Ngoại lệ ${o.lotCode} — ${o.status === 'APPROVED' ? 'đã duyệt' : 'bị từ chối'}`, detail: `${o.orderCode} lô ${o.batchNo} · ${o.materialName}`, status: o.status === 'APPROVED' ? 'Được xuất bao ngoại lệ' : 'Lấy đúng bao gợi ý FEFO', tone: o.status === 'APPROVED' ? 'success' : 'danger', actionLabel: 'Xem' });
    }
  }
  if (has(Role.THU_KHO_2)) {
    for (const l of crossCheckQueue(db)) {
      const bags = bagsOfLot(db, l.lotCode);
      const done = bags.filter((b) => b.status === BagStatus.CROSS_CHECKED).length;
      out.push({ id: `cc-${l.lotCode}`, screen: 'kiem-cheo', title: `${l.lotCode} · ${l.materialName}`, detail: `Đã quét ${done}/${bags.length} bao`, status: 'Chờ quét kiểm chéo lần 2', tone: 'info', actionLabel: 'Quét' });
    }
  }
  if (has(Role.TRUONG_KHO)) {
    for (const o of db.overrides.filter((x) => x.status === 'PENDING')) {
      out.push({ id: `ovp-${o.id}`, screen: 'duyet-biet-tru', title: `Xin duyệt ngoại lệ — ${o.lotCode}`, detail: `${o.requestedBy} · ${o.orderCode} lô ${o.batchNo}`, status: 'Chờ Trưởng kho quyết định', tone: 'warning', actionLabel: 'Xử lý' });
    }
    for (const l of db.lots.filter((x) => x.status === LotStatus.PENDING_APPROVAL)) {
      out.push({ id: `ap-${l.lotCode}`, screen: 'duyet-biet-tru', title: `${l.lotCode} · ${l.materialName}`, detail: l.crossCheckNote ? `Kiểm chéo chưa đủ: ${l.crossCheckNote}` : `${l.bagCount} bao — đã kiểm chéo đủ`, status: 'Chờ duyệt chuyển biệt trữ QC', tone: l.crossCheckNote ? 'warning' : 'info', actionLabel: 'Xem' });
    }
  }
  if (has(Role.QC)) {
    for (const l of qcQueue(db)) {
      const days = qcWaitingDays(l);
      const late = days > QC_PENDING_WARNING_DAYS;
      out.push({ id: `qc-${l.lotCode}`, screen: 'kiem-nghiem', title: `${l.lotCode} · ${l.materialName}`, detail: `Biệt trữ từ ${l.quarantineSince ? formatDate(l.quarantineSince) : '—'}`, status: late ? `Chờ QC ${days} ngày (> ${QC_PENDING_WARNING_DAYS})` : `Chờ QC ${days} ngày`, tone: late ? 'warning' : 'neutral', actionLabel: 'Xem' });
    }
  }
  return out;
}

export function notificationsFor(db: DemoDb, roles: Role[]): DemoNotification[] {
  const all: DemoNotification[] = [];
  for (const o of db.overrides.filter((x) => x.status === 'PENDING')) {
    all.push({ id: `ov-${o.id}`, title: `Xin duyệt ngoại lệ xuất kho — ${o.lotCode}`, detail: `${o.requestedBy} · Lệnh ${o.orderCode}`, at: o.requestedAt, tone: 'warning', roles: [Role.TRUONG_KHO, Role.ADMIN] });
  }
  for (const l of db.lots) {
    if (l.status === LotStatus.QUARANTINE && qcWaitingDays(l) > QC_PENDING_WARNING_DAYS) {
      all.push({ id: `qc-${l.lotCode}`, title: `Lô chờ QC quá ${QC_PENDING_WARNING_DAYS} ngày — ${l.lotCode}`, detail: 'Cron 00:00 gắn cờ cảnh báo (BR-JOB-03)', at: `${DEMO_TODAY}T00:00:00+07:00`, tone: 'warning', roles: [Role.TRUONG_KHO, Role.QC, Role.ADMIN] });
    }
    const left = daysBetween(DEMO_TODAY, l.expDate);
    const live = l.status !== LotStatus.REJECTED && db.bags.some((b) => b.lotCode === l.lotCode && b.remainingG > 0);
    if (live && left < 0) {
      all.push({ id: `ex-${l.lotCode}`, title: `Lô quá hạn — ${l.lotCode} ${l.materialName}`, detail: 'Bao còn tồn chuyển EXPIRED, khóa xuất (BR-JOB-01)', at: `${l.expDate}T00:00:00+07:00`, tone: 'danger', roles: [Role.TRUONG_KHO, Role.QC, Role.ADMIN] });
    } else if (live && left < NEAR_EXPIRY_DAYS && l.status === LotStatus.AVAILABLE) { // BR-JOB-02: còn < 90 ngày
      all.push({ id: `ne-${l.lotCode}`, title: `Lô cận hạn ${left} ngày — ${l.lotCode}`, detail: `${l.materialName} · HSD ${formatDate(l.expDate)} (BR-JOB-02)`, at: `${DEMO_TODAY}T00:00:00+07:00`, tone: 'warning', roles: [Role.TRUONG_KHO, Role.QC, Role.ADMIN] });
    }
  }
  return all.filter((n) => hasAnyRole(roles, n.roles)).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}
