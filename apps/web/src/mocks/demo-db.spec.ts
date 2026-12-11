/**
 * Kho dữ liệu demo đóng vai "server": mỗi thao tác phải kiểm tra vai trò, trạng thái, quy tắc nghiệp vụ
 * và ghi nguyên tử (lỗi → không ghi gì). Mọi thao tác chờ `wait(450)` → dùng fake timers.
 */
import { Role, type SessionUser } from '@/types/auth';
import { BagStatus, LotStatus } from '@/types/inventory';
import { BatchStatus, type OcrField } from '@/types/wms';
import { BOM_PARACETAMOL, SEED_AUDIT } from './demo-seed';
import { demoAdmin, demoIssue, demoProduction, demoReceiving, demoWarehouse, isMaterialIssued, type DemoDb } from './demo-db';

const KEY = 'hogia.demo.db.v2';
const user = (username: string, role: Role): SessionUser => ({ id: username, username, fullName: username, roles: [role] });
const KIEM_CANG = user('kiemcang', Role.KIEM_HANG_CANG);
const TK1 = user('thukho1', Role.THU_KHO_1);
const TK2 = user('thukho2', Role.THU_KHO_2);
const TRUONG_KHO = user('truongkho', Role.TRUONG_KHO);
const QC = user('qc', Role.QC);
const ADMIN = user('admin', Role.ADMIN);

const ORDER = 'LSX-2026-012';
const STARCH = { orderCode: ORDER, batchNo: 7, materialName: 'Tinh bột sắn' };
const bagId = (lotCode: string, seq: number) => `${lotCode}#${seq}`;

function db(): DemoDb {
  return JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as DemoDb;
}
function qrOf(lotCode: string, seq: number): string {
  return db().bags.find((b) => b.id === bagId(lotCode, seq))!.qr;
}

/** Chạy 1 thao tác async của demo-db, cho đồng hồ giả chạy qua thời gian chờ. */
async function run<T>(p: Promise<T>): Promise<T> {
  const settled = p.then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  );
  await jest.advanceTimersByTimeAsync(2_000);
  const r = await settled;
  if (!r.ok) throw r.error;
  return r.value;
}

beforeEach(() => {
  jest.useFakeTimers();
  demoAdmin.reset();
});
afterEach(() => {
  jest.useRealTimers();
});

describe('Ghi nguyên tử + audit (BR-AUDIT-01)', () => {
  it('lỗi giữa chừng thì không ghi gì, kể cả audit', async () => {
    const before = db();
    // Lệnh đã phát hành → không sửa được (lỗi trong transaction)
    await expect(run(demoProduction.saveOrder({ code: ORDER, productName: 'X', bom: BOM_PARACETAMOL }, false, TRUONG_KHO))).rejects.toMatchObject({ code: 'INVALID_STATE_TRANSITION' });
    expect(db()).toEqual(before);
  });

  it('thời điểm audit theo giờ Việt Nam cùng dạng dữ liệu mẫu (+07:00)', async () => {
    await run(demoAdmin.createApiKey('Thử', ADMIN));
    expect(db().audit[0].at).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+07:00$/);
  });

  it('khôi phục dữ liệu demo về bản gốc', async () => {
    await run(demoAdmin.createApiKey('Thử', ADMIN));
    demoAdmin.reset();
    expect(db().audit).toHaveLength(SEED_AUDIT.length);
    expect(db().apiKeys.some((k) => k.name === 'Thử')).toBe(false);
  });
});

describe('Phân quyền thao tác (BR-AUTH-01)', () => {
  it.each<[string, () => Promise<unknown>]>([
    ['QC kết luận — Thủ kho 1', () => demoWarehouse.qcDecide('LOT2026-0123', true, '', TK1)],
    ['Duyệt biệt trữ — Admin', () => demoWarehouse.approveQuarantine('LOT2026-0130', ADMIN)],
    ['Duyệt ngoại lệ — Thủ kho 1 tự duyệt', () => demoIssue.decideOverride('ovr-0097', true, '', TK1)],
    ['Tạo API key — QC', () => demoAdmin.createApiKey('x', QC)],
    ['Nhận dạng OCR phiếu cảng — Thủ kho 1', () => demoReceiving.runOcr('PKC-2026-1207', TK1)],
  ])('%s → FORBIDDEN_ROLE', async (_name, action) => {
    await expect(run(action())).rejects.toMatchObject({ code: 'FORBIDDEN_ROLE', status: 403 });
  });
});

describe('Kiểm hàng cảng & nhập kho 2 lớp (BR-RCV)', () => {
  const values: Record<OcrField, string> = { lotCode: 'LM-1', materialName: 'Lactose monohydrat', bagCount: '16', packagingSpec: '20 kg/bao', mfgDate: '2026-11-04', expDate: '2028-11-03' };

  it('chốt lớp 1: số bao phải nguyên dương, quy cách đọc được', async () => {
    await expect(run(demoReceiving.portConfirm('PKC-2026-1207', { ...values, bagCount: '0' }, KIEM_CANG))).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    await expect(run(demoReceiving.portConfirm('PKC-2026-1207', { ...values, packagingSpec: 'bao lớn' }, KIEM_CANG))).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    await expect(run(demoReceiving.portConfirm('PKC-2026-1207', { ...values, lotCode: ' ' }, KIEM_CANG))).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('khối lượng/bao đóng băng theo quy cách đã chốt và đi vào lô kho (BR-RCV-06/07)', async () => {
    await run(demoReceiving.portConfirm('PKC-2026-1207', values, KIEM_CANG));
    expect(db().receipts.find((r) => r.code === 'PKC-2026-1207')!.bagWeightG).toBe(20_000);
    const lotCode = await run(demoReceiving.warehouseConfirm('PKC-2026-1207', 16, TK1));
    expect(db().lots.find((l) => l.lotCode === lotCode)!.bagWeightG).toBe(20_000);
  });

  it('không nhận dạng lại phiếu đã chốt', async () => {
    await expect(run(demoReceiving.runOcr('PKC-2026-1205', KIEM_CANG))).rejects.toMatchObject({ code: 'INVALID_STATE_TRANSITION' });
  });

  it('bỏ ảnh là soft delete (BR-AUDIT-02)', async () => {
    await run(demoReceiving.addImage('PKC-2026-1207', { id: 'img-1', kind: 'VAN_DON', fileName: 'a.jpg', sizeBytes: 1, width: 1, height: 1 }, KIEM_CANG));
    await run(demoReceiving.removeImage('PKC-2026-1207', 'img-1', KIEM_CANG));
    expect(db().receipts.find((r) => r.code === 'PKC-2026-1207')!.images).toHaveLength(0);
    expect(db().deletedImages).toEqual([expect.objectContaining({ id: 'img-1', receiptCode: 'PKC-2026-1207', deletedAt: expect.any(String) })]);
  });

  it('biên bản sai lệch cần mô tả ≥ 10 ký tự', async () => {
    await expect(run(demoReceiving.reportDiscrepancy('PKC-2026-1205', 7, 'thiếu', 1, TK1))).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});

describe('Kiểm chéo & QC (BR-QR-04, BR-QC-01…03)', () => {
  it('chỉ hoàn tất kiểm chéo lô đang chờ kiểm chéo', async () => {
    await expect(run(demoWarehouse.completeCrossCheck('LOT2026-0130', 'đã đủ bao rồi, hoàn tất lại lần nữa', TK2))).rejects.toMatchObject({ code: 'INVALID_STATE_TRANSITION' });
    await expect(run(demoWarehouse.completeCrossCheck('LOT2026-0123', 'đã đủ bao rồi, hoàn tất lại lần nữa', TK2))).rejects.toMatchObject({ code: 'INVALID_STATE_TRANSITION' });
  });

  it('thiếu bao phải có lý do ≥ 20 ký tự, ghi chú vào lô', async () => {
    await expect(run(demoWarehouse.completeCrossCheck('LOT2026-0128', 'thiếu', TK2))).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    await run(demoWarehouse.completeCrossCheck('LOT2026-0128', 'Bao 12 rách tem, chờ in lại tem mới', TK2));
    const lot = db().lots.find((l) => l.lotCode === 'LOT2026-0128')!;
    expect(lot.status).toBe(LotStatus.PENDING_APPROVAL);
    expect(lot.crossCheckNote).toContain('Thiếu 12/12');
  });

  it('QC Đạt → Tem Xanh, bao mở khóa', async () => {
    await run(demoWarehouse.qcDecide('LOT2026-0123', true, '', QC));
    expect(db().lots.find((l) => l.lotCode === 'LOT2026-0123')!.status).toBe(LotStatus.AVAILABLE);
    expect(db().bags.filter((b) => b.lotCode === 'LOT2026-0123').every((b) => b.status === BagStatus.AVAILABLE)).toBe(true);
  });

  it('QC Không đạt → Tem Đỏ, khóa vĩnh viễn (không kết luận lại được)', async () => {
    await run(demoWarehouse.qcDecide('LOT2026-0123', false, 'Định lượng 96%', QC));
    expect(db().bags.filter((b) => b.lotCode === 'LOT2026-0123').every((b) => b.status === BagStatus.REJECTED)).toBe(true);
    await expect(run(demoWarehouse.qcDecide('LOT2026-0123', true, '', QC))).rejects.toMatchObject({ code: 'INVALID_STATE_TRANSITION' });
  });
});

describe('Xuất kho FEFO & ngoại lệ (BR-FEFO-01…03)', () => {
  it('bao sai thứ tự FEFO không có ngoại lệ → FEFO_VIOLATION', async () => {
    await expect(run(demoIssue.confirmIssue({ ...STARCH, bagQr: qrOf('LOT2026-0118', 17) }, TK1))).rejects.toMatchObject({ code: 'FEFO_VIOLATION' });
  });

  it('không xuất trùng 1 bao; nhiều bao đến khi đủ định mức (BR-SPL-01)', async () => {
    const bag16 = qrOf('LOT2026-0118', 16);
    // Bấm 2 lần liên tiếp: chỉ 1 phiếu xuất được ghi
    const results = await Promise.allSettled([run(demoIssue.confirmIssue({ ...STARCH, bagQr: bag16 }, TK1)), run(demoIssue.confirmIssue({ ...STARCH, bagQr: bag16 }, TK1))]);
    expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(isMaterialIssued(db(), STARCH)).toBe(false); // bao 16 chỉ còn 6 kg < 19 kg
    await run(demoIssue.confirmIssue({ ...STARCH, bagQr: qrOf('LOT2026-0118', 17) }, TK1));
    expect(isMaterialIssued(db(), STARCH)).toBe(true);
    await expect(run(demoIssue.confirmIssue({ ...STARCH, bagQr: qrOf('LOT2026-0118', 18) }, TK1))).rejects.toMatchObject({ code: 'INVALID_STATE_TRANSITION' });
  });

  it('lý do ngoại lệ < 20 ký tự bị từ chối', async () => {
    await expect(run(demoIssue.requestOverride({ ...STARCH, bagQr: qrOf('LOT2026-0118', 17), reason: 'kẹt pallet' }, TK1))).rejects.toMatchObject({ code: 'OVERRIDE_REASON_TOO_SHORT' });
  });

  it('bao không được phép xuất (đã hết / chờ QC) không xin ngoại lệ được (BR-FEFO-02, BR-QC-01)', async () => {
    const reason = 'Bao đúng thứ tự bị kẹt dưới pallet hàng nặng';
    const natri = { ...STARCH, materialName: 'Natri croscarmellose' };
    await expect(run(demoIssue.requestOverride({ ...natri, bagQr: qrOf('LOT2026-0088', 1), reason }, TK1))).rejects.toMatchObject({ code: 'BAG_LOCKED' });
    const para = { ...STARCH, materialName: 'Paracetamol (Acetaminophen) BP' };
    // Paracetamol lô 7 đã cân → không còn xuất/xin ngoại lệ
    await expect(run(demoIssue.requestOverride({ ...para, bagQr: qrOf('LOT2026-0123', 1), reason }, TK1))).rejects.toMatchObject({ code: 'INVALID_STATE_TRANSITION' });
  });

  it('luồng ngoại lệ: xin → Trưởng kho duyệt → xuất đúng bao đã duyệt, dùng 1 lần', async () => {
    const bag17 = qrOf('LOT2026-0118', 17);
    const id = await run(demoIssue.requestOverride({ ...STARCH, bagQr: bag17, reason: 'Bao 16/40 kẹt dưới pallet, không lấy ra an toàn' }, TK1));
    expect(db().overrides[0]).toMatchObject({ id, violation: 'OPEN_BAG_FIRST', expectedBagQr: qrOf('LOT2026-0118', 16), status: 'PENDING' });
    // Bao khác bao đã xin → không dùng được ngoại lệ
    await run(demoIssue.decideOverride(id, true, '', TRUONG_KHO));
    await expect(run(demoIssue.confirmIssue({ ...STARCH, bagQr: qrOf('LOT2026-0118', 18), overrideId: id }, TK1))).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    await run(demoIssue.confirmIssue({ ...STARCH, bagQr: bag17, overrideId: id }, TK1));
    expect(db().issues[0]).toMatchObject({ bagQr: bag17, overrideId: id });
    await expect(run(demoIssue.decideOverride(id, false, '', TRUONG_KHO))).rejects.toMatchObject({ code: 'INVALID_STATE_TRANSITION' });
  });

  it('không duyệt ngoại lệ khi nguyên liệu đã xuất đủ đúng FEFO', async () => {
    const id = await run(demoIssue.requestOverride({ ...STARCH, bagQr: qrOf('LOT2026-0118', 17), reason: 'Bao 16/40 kẹt dưới pallet, không lấy ra an toàn' }, TK1));
    await run(demoIssue.confirmIssue({ ...STARCH, bagQr: qrOf('LOT2026-0118', 16) }, TK1));
    await run(demoIssue.confirmIssue({ ...STARCH, bagQr: qrOf('LOT2026-0118', 17) }, TK1));
    await expect(run(demoIssue.decideOverride(id, true, '', TRUONG_KHO))).rejects.toMatchObject({ code: 'INVALID_STATE_TRANSITION' });
    await run(demoIssue.decideOverride(id, false, 'Đã xuất đúng thứ tự', TRUONG_KHO));
  });
});

describe('Cân pha chế & đóng gói (BR-SPL-01, BR-PRD-03)', () => {
  const ctx = { orderCode: ORDER, batchNo: 7 };
  const verifiedFor = (material: string, g: number) => demoProduction.plan(db(), material, g, ctx).allocation!.map((a) => a.bagId);

  it('cân gộp: lấy hết bao dùng dở rồi cân bù bao kế tiếp, không âm khối lượng', async () => {
    await run(demoProduction.dispense(ORDER, 7, 1, 19_000, verifiedFor('Tinh bột sắn', 19_000), TK1));
    const bags = db().bags;
    expect(bags.find((b) => b.id === bagId('LOT2026-0118', 16))).toMatchObject({ remainingG: 0, status: BagStatus.CONSUMED });
    expect(bags.find((b) => b.id === bagId('LOT2026-0118', 17))).toMatchObject({ remainingG: 12_000, status: BagStatus.IN_USE });
    expect(bags.every((b) => b.remainingG >= 0)).toBe(true);
  });

  it('bao đã quét phải khớp kế hoạch; ngoài dung sai bị chặn', async () => {
    await expect(run(demoProduction.dispense(ORDER, 7, 1, 19_000, [bagId('LOT2026-0118', 16)], TK1))).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    await expect(run(demoProduction.dispense(ORDER, 7, 1, 20_000, verifiedFor('Tinh bột sắn', 20_000), TK1))).rejects.toMatchObject({ code: 'WEIGHT_OUT_OF_TOLERANCE' });
    await expect(run(demoProduction.dispense(ORDER, 8, 1, 19_000, verifiedFor('Tinh bột sắn', 19_000), TK1))).rejects.toMatchObject({ code: 'INVALID_STATE_TRANSITION' });
  });

  it('đủ 4 NL → Khâu phụ → Đóng gói → Hoàn tất, cấp mã lô TP, lô kế tiếp bắt đầu cân', async () => {
    await run(demoProduction.dispense(ORDER, 7, 1, 19_000, verifiedFor('Tinh bột sắn', 19_000), TK1));
    await run(demoProduction.dispense(ORDER, 7, 2, 900, verifiedFor('Magnesi stearat', 900), TK1));
    await run(demoProduction.dispense(ORDER, 7, 3, 1_200, verifiedFor('Natri croscarmellose', 1_200), TK1));
    const batch = () => db().orders.find((o) => o.code === ORDER)!.batches;
    expect(batch()[6].status).toBe(BatchStatus.DISPENSED);
    await run(demoProduction.advance(ORDER, 7, TK1));
    expect(batch()[6].status).toBe(BatchStatus.SUB_PROCESS);
    expect(await run(demoProduction.advance(ORDER, 7, TK1))).toBe('TP2026-012-07');
    expect(batch()[6].status).toBe(BatchStatus.COMPLETED);
    expect(batch()[7].status).toBe(BatchStatus.DISPENSING);
    const steps = db().audit.filter((a) => a.entity === 'production_batches' && a.entityId === `${ORDER}/7`).map((a) => a.after?.status);
    expect(steps).toEqual([BatchStatus.COMPLETED, BatchStatus.PACKAGING, BatchStatus.SUB_PROCESS, BatchStatus.DISPENSED]);
  });
});

describe('Lệnh sản xuất & API key', () => {
  it('BOM sai → VALIDATION_ERROR, không ghi audit', async () => {
    const audit = db().audit.length;
    await expect(run(demoProduction.saveOrder({ productName: '', bom: BOM_PARACETAMOL }, true, TRUONG_KHO))).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(db().audit).toHaveLength(audit);
  });

  it('phát hành lệnh → 20 lô, lô 1 bắt đầu cân (BR-PRD-01)', async () => {
    const code = await run(demoProduction.saveOrder({ productName: 'Paracetamol 500 mg', bom: BOM_PARACETAMOL }, true, TRUONG_KHO));
    const order = db().orders.find((o) => o.code === code)!;
    expect(order.status).toBe('RELEASED');
    expect(order.batches).toHaveLength(20);
    expect(order.batches[0].status).toBe(BatchStatus.DISPENSING);
    expect(order.batches.slice(1).every((b) => b.status === BatchStatus.PLANNED)).toBe(true);
  });

  it('API key: trả đầy đủ 1 lần, chỉ lưu prefix', async () => {
    const full = await run(demoAdmin.createApiKey('Kế toán', ADMIN));
    expect(db().apiKeys[0].prefix).toBe(full.slice(0, 13));
    expect(window.localStorage.getItem(KEY)).not.toContain(full);
  });
});
