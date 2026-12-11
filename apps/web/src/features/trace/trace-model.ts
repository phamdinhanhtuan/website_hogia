/**
 * Truy xuất 2 chiều (BR-TRC-01): mã lô thành phẩm → từng bao NL → lô kho → phiếu nhập cảng (ngược),
 * và mã lô/bao NL → các lô SX → mã lô thành phẩm (xuôi). Tính từ dữ liệu đang có (demo);
 * Backend thật: GET /trace/backward/:fgLotCode, GET /trace/forward/:rawLotOrBagQr.
 */
import { bagSeqLabel, parseBagQr } from '@/lib/qr';
import { formatDate, formatDateTime } from '@/lib/format';
import { BAG_STATUS_TEXT, BATCH_STATUS_TEXT, LOT_STATUS_TEXT } from '@/lib/status-labels';
import { formatWeight } from '@/lib/weight';
import type { DemoDb } from '@/mocks/demo-db';
import type { Batch, ProductionOrder } from '@/types/wms';

export type TraceNodeType = 'fg' | 'batch' | 'material' | 'bag' | 'lot' | 'receipt';

export interface TraceNode {
  id: string;
  type: TraceNodeType;
  title: string;
  subtitle?: string;
  details?: { label: string; value: string }[];
  children: TraceNode[];
}

export const NODE_LABEL: Record<TraceNodeType, string> = {
  fg: 'Thành phẩm',
  batch: 'Lô sản xuất',
  material: 'Nguyên liệu',
  bag: 'Bao nguyên liệu',
  lot: 'Lô kho',
  receipt: 'Phiếu nhập cảng',
};

const DOC: Record<string, string> = { VAN_DON: 'Vận đơn', PACKING_LIST: 'Packing List', TEM_BAO_BI: 'Tem bao bì', HIEN_TRANG: 'Hiện trạng' };

function receiptNode(db: DemoDb, code: string): TraceNode | null {
  const r = db.receipts.find((x) => x.code === code);
  if (!r) return null;
  return {
    id: `rc:${r.code}`,
    type: 'receipt',
    title: r.code,
    subtitle: `${r.port} · Container ${r.container}`,
    details: [
      { label: 'Nhà cung cấp', value: r.supplier },
      { label: 'Chốt lớp 1', value: r.portConfirmedAt ? `${r.portConfirmedBy} · ${formatDateTime(r.portConfirmedAt)}` : '—' },
      { label: 'Xác nhận lớp 2', value: r.warehouseConfirmedAt ? `${r.warehouseConfirmedBy} · ${formatDateTime(r.warehouseConfirmedAt)}` : '—' },
      { label: 'Ảnh chứng từ', value: r.images.map((i) => DOC[i.kind]).join(', ') || '—' },
    ],
    children: [],
  };
}

function lotNode(db: DemoDb, lotCode: string, withReceipt: boolean): TraceNode | null {
  const l = db.lots.find((x) => x.lotCode === lotCode);
  if (!l) return null;
  const rc = withReceipt ? receiptNode(db, l.receiptCode) : null;
  return {
    id: `lot:${l.lotCode}`,
    type: 'lot',
    title: l.lotCode,
    subtitle: `${l.materialName} · ${l.supplier}`,
    details: [
      { label: 'NSX / HSD', value: `${formatDate(l.mfgDate)} / ${formatDate(l.expDate)}` },
      { label: 'Quy cách', value: `${l.bagCount} bao × ${l.packagingSpec}` },
      { label: 'Kết luận QC', value: l.qcDecidedAt ? `${LOT_STATUS_TEXT[l.status]} · ${l.qcDecidedBy} · ${formatDateTime(l.qcDecidedAt)}` : LOT_STATUS_TEXT[l.status] },
    ],
    children: rc ? [rc] : [],
  };
}

function batchesUsing(db: DemoDb, predicate: (bagQr: string, lotCode: string) => boolean) {
  const out: { order: ProductionOrder; batch: Batch; usages: { material: string; bagQr: string; takeG: number }[] }[] = [];
  for (const order of db.orders) {
    for (const batch of order.batches) {
      const usages = batch.items.flatMap((i) => i.usages.filter((u) => predicate(u.bagQr, u.lotCode)).map((u) => ({ material: i.materialName, bagQr: u.bagQr, takeG: u.takeG })));
      if (usages.length) out.push({ order, batch, usages });
    }
  }
  return out;
}

function fgNode(order: ProductionOrder, batch: Batch, children: TraceNode[]): TraceNode {
  return {
    id: `fg:${batch.fgLotCode ?? `${order.code}/${batch.no}`}`,
    type: batch.fgLotCode ? 'fg' : 'batch',
    title: batch.fgLotCode ?? `${order.code} · lô ${batch.no}/${order.batchCount} (chưa đóng gói)`,
    subtitle: `${order.productName} · ${order.code} · lô ${batch.no}/${order.batchCount}`,
    details: batch.completedAt ? [{ label: 'Hoàn tất đóng gói', value: formatDateTime(batch.completedAt) }] : [{ label: 'Trạng thái', value: BATCH_STATUS_TEXT[batch.status] }],
    children,
  };
}

/** Ngược: mã lô TP → lô SX → NL → bao → lô kho → phiếu nhập. */
export function traceBackward(db: DemoDb, fgCode: string): TraceNode | null {
  const code = fgCode.trim().toUpperCase();
  for (const order of db.orders) {
    const batch = order.batches.find((b) => b.fgLotCode === code);
    if (!batch) continue;
    const materials: TraceNode[] = batch.items.map((i) => ({
      id: `m:${batch.no}:${i.materialName}`,
      type: 'material',
      title: i.materialName,
      subtitle: `Định mức ${formatWeight(i.standardG)} · thực cân ${i.actualG !== undefined ? formatWeight(i.actualG) : '—'}`,
      details: i.weighedAt ? [{ label: 'Người cân', value: `${i.weighedBy} · ${formatDateTime(i.weighedAt)}` }] : [],
      children: i.usages.map((u) => {
        const p = parseBagQr(u.bagQr);
        const lot = lotNode(db, u.lotCode, true);
        return {
          id: `bag:${batch.no}:${u.bagQr}`,
          type: 'bag' as const,
          title: p ? `${p.lotCode} · bao ${bagSeqLabel(p.seq, p.total)}` : u.bagQr,
          subtitle: `Lấy ${formatWeight(u.takeG)} · ${u.bagQr}`,
          children: lot ? [lot] : [],
        };
      }),
    }));
    return fgNode(order, batch, materials);
  }
  return null;
}

/** Xuôi: mã lô kho hoặc mã QR bao → lô SX → mã lô TP (kèm nguồn gốc phiếu nhập). */
export function traceForward(db: DemoDb, raw: string): TraceNode | null {
  const code = raw.trim().toUpperCase();
  const bag = db.bags.find((b) => b.qr === code);
  const lotCode = bag ? bag.lotCode : db.lots.find((l) => l.lotCode === code)?.lotCode;
  if (!lotCode) return null;
  const root = lotNode(db, lotCode, true)!;
  const uses = batchesUsing(db, (qr, lc) => (bag ? qr === bag.qr : lc === lotCode));
  const forward = uses.map(({ order, batch, usages }) =>
    fgNode(
      order,
      batch,
      usages.map((u) => {
        const p = parseBagQr(u.bagQr);
        return { id: `use:${batch.no}:${u.bagQr}:${u.material}`, type: 'bag' as const, title: p ? `Bao ${bagSeqLabel(p.seq, p.total)}` : u.bagQr, subtitle: `${u.material} · lấy ${formatWeight(u.takeG)}`, children: [] };
      }),
    ),
  );
  if (bag) {
    return {
      id: `bag:${bag.qr}`,
      type: 'bag',
      title: `${bag.lotCode} · bao ${bagSeqLabel(bag.seq, bag.total)}`,
      subtitle: `${bag.qr} · còn ${formatWeight(bag.remainingG)} · ${BAG_STATUS_TEXT[bag.status]}`,
      details: [{ label: 'Vị trí', value: bag.location }],
      children: [...forward, root],
    };
  }
  return { ...root, children: [...forward, ...root.children] };
}

export function detectKind(db: DemoDb, raw: string): 'fg' | 'raw' | null {
  const code = raw.trim().toUpperCase();
  if (!code) return null;
  if (db.orders.some((o) => o.batches.some((b) => b.fgLotCode === code))) return 'fg';
  if (db.bags.some((b) => b.qr === code) || db.lots.some((l) => l.lotCode === code)) return 'raw';
  return null;
}
