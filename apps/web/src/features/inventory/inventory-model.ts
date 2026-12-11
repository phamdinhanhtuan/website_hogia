/**
 * Tồn vật lý & cảnh báo 3 mức (BR-DSH-01, BR-JOB-01/02/03) tính từ dữ liệu đang có.
 * Backend thật: GET /dashboard/inventory (docs/05 §5).
 */
import { DSH_ORANGE_EXPIRY_DAYS, NEAR_EXPIRY_DAYS, QC_PENDING_WARNING_DAYS } from '@/lib/business-rules';
import { daysBetween } from '@/lib/format';
import { DEMO_TODAY, lotRemainingG, type DemoDb } from '@/mocks/demo-db';
import { BagStatus, LotStatus, type AlertLevel, type InventorySummary, type LotAttention, type MaterialLot } from '@/types/inventory';

export interface InventoryRow extends MaterialLot {
  daysLeft: number;
  level?: AlertLevel;
  reason?: string;
}

/**
 * Phân loại cảnh báo cho 1 lô — mức cao nhất thắng (Đỏ > Cam > Vàng).
 * Điều kiện theo ĐỀ XUẤT DOCX §10 (PROPOSED, chờ chốt — xem DSH_ORANGE_EXPIRY_DAYS).
 */
export function classify(lot: MaterialLot, today = DEMO_TODAY): { level?: AlertLevel; reason?: string; daysLeft: number } {
  const daysLeft = daysBetween(today, lot.expDate);
  if (lot.expired || daysLeft < 0) return { level: 'red', reason: `Quá hạn ${-daysLeft} ngày — đã khóa xuất (BR-JOB-01)`, daysLeft };
  if (lot.status === LotStatus.REJECTED) return { level: 'red', reason: 'QC Không đạt — khóa vĩnh viễn', daysLeft };
  if (daysLeft < DSH_ORANGE_EXPIRY_DAYS) return { level: 'orange', reason: `Cận hạn — còn ${daysLeft} ngày (< ${DSH_ORANGE_EXPIRY_DAYS})`, daysLeft };
  if (daysLeft < NEAR_EXPIRY_DAYS) return { level: 'yellow', reason: `Cận hạn — còn ${daysLeft} ngày (< ${NEAR_EXPIRY_DAYS}, BR-JOB-02)`, daysLeft };
  if (lot.status === LotStatus.QUARANTINE && lot.quarantineSince) {
    const waited = daysBetween(lot.quarantineSince, today);
    if (waited > QC_PENDING_WARNING_DAYS) return { level: 'yellow', reason: `Chờ QC ${waited} ngày (> ${QC_PENDING_WARNING_DAYS}, BR-JOB-03)`, daysLeft };
  }
  return { daysLeft };
}

export function materialLotsFrom(db: DemoDb): MaterialLot[] {
  return db.lots.map((l) => ({
    lotCode: l.lotCode,
    materialName: l.materialName,
    supplier: l.supplier,
    packagingSpec: l.packagingSpec,
    bagCount: l.bagCount,
    remainingG: l.split ? lotRemainingG(db, l.lotCode) : l.bagCount * l.bagWeightG,
    mfgDate: l.mfgDate,
    expDate: l.expDate,
    status: l.status,
    quarantineSince: l.quarantineSince,
    expired: db.bags.some((b) => b.lotCode === l.lotCode && b.status === BagStatus.EXPIRED),
  }));
}

export function inventoryRows(db: DemoDb): InventoryRow[] {
  return materialLotsFrom(db).map((lot) => ({ ...lot, ...classify(lot) }));
}

export function summarize(lots: MaterialLot[], today = DEMO_TODAY): InventorySummary {
  const attention: LotAttention[] = [];
  let nearExpiryLots = 0;
  let expiredLots = 0;
  let qcOverdueLots = 0;
  for (const lot of lots) {
    const c = classify(lot, today);
    if (lot.expired || c.daysLeft < 0) expiredLots += 1;
    else if (c.daysLeft < NEAR_EXPIRY_DAYS && lot.remainingG > 0) nearExpiryLots += 1;
    if (lot.status === LotStatus.QUARANTINE && lot.quarantineSince && daysBetween(lot.quarantineSince, today) > QC_PENDING_WARNING_DAYS) qcOverdueLots += 1;
    if (c.level && (lot.remainingG > 0 || c.level === 'red')) attention.push({ lot, level: c.level, reason: c.reason! });
  }
  const order = { red: 0, orange: 1, yellow: 2 } as const;
  attention.sort((a, b) => order[a.level] - order[b.level]);
  // Tồn vật lý: cộng số nguyên gram, không float (BR-WGT-01)
  const totalRemainingG = lots.reduce((s, l) => s + l.remainingG, 0);
  return { asOfDate: today, totalRemainingG, nearExpiryLots, expiredLots, qcOverdueLots, attention };
}
