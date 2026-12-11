'use client';

/**
 * KHO DỮ LIỆU DEMO (chỉ chế độ "Dữ liệu demo").
 * - Lưu ở localStorage của trình duyệt → các tab dùng chung, sự kiện `storage` giả lập realtime
 *   (VD Thủ kho xin ngoại lệ ở tab Tablet → Trưởng kho thấy ngay ở tab PC). Backend thật dùng
 *   WebSocket /realtime (docs/05 §8).
 * - Mỗi thao tác ghi đóng vai "server": kiểm tra vai trò (BR-AUTH-01), trạng thái (docs/03 §4),
 *   quy tắc nghiệp vụ (lib/business-rules.ts) rồi mới ghi, kèm audit (BR-AUDIT-01).
 * - Không có xóa vật lý (BR-AUDIT-02): thu hồi/đóng/bỏ ảnh chỉ đổi trạng thái hoặc đánh dấu `deletedAt`.
 * Khi Backend có endpoint, service tương ứng gọi API — giao diện không đổi.
 */
import { useSyncExternalStore } from 'react';
import { ApiError } from '@/services/api-client';
import {
  allocateWeight,
  BAG_COUNT_PATTERN,
  bagWeightFromSpec,
  BATCHES_PER_ORDER,
  bomHasErrors,
  FEFO_VIOLATION_TEXT,
  isIssuable,
  isOverrideReasonValid,
  isWithinRange,
  OVERRIDE_REASON_MIN_LENGTH,
  sortFefo,
  validateMfgExp,
  validateBom,
  validatePick,
  type BagAllocation,
  type FefoCandidate,
  type FefoResult,
} from '@/lib/business-rules';
import { daysBetween } from '@/lib/format';
import { demoShortHash, formatBagQr, parseBagQr } from '@/lib/qr';
import { hasAnyRole, primaryRole } from '@/lib/roles';
import { assertWeightGram } from '@/lib/weight';
import { Role, type SessionUser } from '@/types/auth';
import { BagStatus, LotStatus } from '@/types/inventory';
import {
  AuditAction,
  BatchStatus,
  ReceiptStatus,
  type ApiKeyRecord,
  type AuditEntry,
  type Bag,
  type Batch,
  type DispensingItem,
  type DocImage,
  type IssueRecord,
  type Lot,
  type OcrField,
  type OverrideRequest,
  type ProductionOrder,
  type Receipt,
} from '@/types/wms';
import {
  DEMO_TODAY,
  SEED_API_KEYS,
  SEED_AUDIT,
  SEED_BAGS,
  SEED_ISSUES,
  SEED_LOTS,
  SEED_ORDERS,
  SEED_OVERRIDES,
  SEED_RECEIPTS,
} from './demo-seed';

export { DEMO_TODAY };

/** Ảnh đã bỏ khỏi phiên kiểm tra — giữ lại bản ghi (soft delete, BR-AUDIT-02). */
export interface DeletedDocImage extends DocImage {
  receiptCode: string;
  deletedAt: string;
  deletedBy: string;
}

export interface DemoDb {
  version: 2;
  lots: Lot[];
  bags: Bag[];
  receipts: Receipt[];
  deletedImages: DeletedDocImage[];
  overrides: OverrideRequest[];
  orders: ProductionOrder[];
  issues: IssueRecord[];
  audit: AuditEntry[];
  apiKeys: ApiKeyRecord[];
}

const KEY = 'hogia.demo.db.v2';

function seed(): DemoDb {
  return structuredClone({
    version: 2 as const,
    lots: SEED_LOTS,
    bags: SEED_BAGS,
    receipts: SEED_RECEIPTS,
    deletedImages: [],
    overrides: SEED_OVERRIDES,
    orders: SEED_ORDERS,
    issues: SEED_ISSUES,
    audit: SEED_AUDIT,
    apiKeys: SEED_API_KEYS,
  });
}

const SERVER_SNAPSHOT: DemoDb = seed();
let state: DemoDb | null = null;
/** false khi lần ghi localStorage gần nhất lỗi (hết dung lượng) → chỉ còn bản trong bộ nhớ tab này. */
let persisted = true;
const listeners = new Set<() => void>();
/** Ảnh vừa chụp trong tab này (object URL không chia sẻ được giữa tab) */
const localPreviews = new Map<string, string>();

function load(): DemoDb {
  if (state) return state;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<DemoDb>) : null;
    // Dữ liệu lưu từ bản trước chưa có `deletedImages` → bổ sung mảng rỗng
    state = parsed?.version === 2 ? ({ ...parsed, deletedImages: parsed.deletedImages ?? [] } as DemoDb) : seed();
  } catch {
    state = seed();
  }
  return state;
}

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: DemoDb) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    persisted = true;
  } catch {
    // Hết dung lượng localStorage: vẫn chạy trong bộ nhớ tab hiện tại
    persisted = false;
  }
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    state = null;
    load();
    emit();
  });
}

export function useDemoDb(): DemoDb {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    load,
    () => SERVER_SNAPSHOT,
  );
}

export function previewUrlOf(imageId: string): string | undefined {
  return localPreviews.get(imageId);
}

function revokePreview(imageId: string) {
  const url = localPreviews.get(imageId);
  if (url) URL.revokeObjectURL(url);
  localPreviews.delete(imageId);
}

// ---------------- helpers ----------------
const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
/** Giờ Việt Nam, cùng dạng với dữ liệu mẫu (`…T08:52:00+07:00`) → so sánh/sắp xếp chuỗi và cắt ngày đều đúng. */
const nowIso = () => `${new Date(Date.now() + VN_OFFSET_MS).toISOString().slice(0, 19)}+07:00`;
let seqId = 0;
const newId = (p: string) => `${p}-${Date.now().toString(36)}${(seqId++).toString(36)}`;

function fail(code: string, message: string, status = 422, details?: Record<string, unknown>): never {
  throw new ApiError(code, message, status, details);
}

/** Vai trò được làm từng nhóm thao tác — khớp ma trận màn hình (features/navigation/screens.ts, DOCX §2). */
const CAN: Record<string, Role[]> = {
  portCheck: [Role.KIEM_HANG_CANG],
  warehouseConfirm: [Role.THU_KHO_1, Role.THU_KHO_2],
  label: [Role.THU_KHO_1],
  crossCheck: [Role.THU_KHO_2],
  approveQuarantine: [Role.TRUONG_KHO], // BR-QC-01
  qc: [Role.QC], // BR-QC-02/03
  issue: [Role.THU_KHO_1],
  decideOverride: [Role.TRUONG_KHO], // BR-FEFO-03
  dispense: [Role.THU_KHO_1],
  orders: [Role.TRUONG_KHO, Role.ADMIN],
  admin: [Role.ADMIN],
};

/** BR-AUTH-01: Backend chặn theo vai trò (`@Roles`) — demo kiểm tra tương tự, không tin giao diện. */
function requireRole(actor: SessionUser, allowed: Role[]) {
  if (!hasAnyRole(actor.roles, allowed)) fail('FORBIDDEN_ROLE', 'Vai trò của bạn không được phép thực hiện thao tác này', 403);
}

function device(): string {
  if (typeof navigator === 'undefined') return '—';
  const touch = navigator.maxTouchPoints > 0;
  return `${touch ? 'Tablet' : 'PC'} · ${window.innerWidth}×${window.innerHeight} (demo)`;
}

function audit(
  db: DemoDb,
  actor: SessionUser,
  action: AuditAction,
  entity: string,
  entityId: string,
  summary: string,
  before?: AuditEntry['before'],
  after?: AuditEntry['after'],
) {
  db.audit.unshift({
    id: newId('a'),
    at: nowIso(),
    username: actor.username,
    fullName: actor.fullName,
    role: primaryRole(actor.roles),
    action,
    entity,
    entityId,
    summary,
    before,
    after,
    ip: '— (demo, IP do Backend ghi)',
    device: device(),
  });
}

/**
 * Chạy 1 thao tác ghi: đọc bản mới nhất → clone → sửa → commit (giống 1 transaction: lỗi thì không ghi gì).
 * Đọc lại localStorage ngay trước khi clone để không ghi đè thay đổi tab khác vừa lưu.
 */
async function mutate<T>(fn: (db: DemoDb) => T, delay?: number): Promise<T> {
  await wait(delay);
  if (persisted) state = null;
  const draft = structuredClone(load());
  const result = fn(draft);
  commit(draft);
  return result;
}

function findLot(db: DemoDb, lotCode: string): Lot {
  return db.lots.find((l) => l.lotCode === lotCode) ?? fail('NOT_FOUND', `Không tìm thấy lô ${lotCode}`, 404);
}
function findReceipt(db: DemoDb, code: string): Receipt {
  return db.receipts.find((r) => r.code === code) ?? fail('NOT_FOUND', `Không tìm thấy phiếu ${code}`, 404);
}
function findOrder(db: DemoDb, code: string): ProductionOrder {
  return db.orders.find((o) => o.code === code) ?? fail('NOT_FOUND', `Không tìm thấy lệnh ${code}`, 404);
}

// ---------------- selectors ----------------
export function bagsOfLot(db: DemoDb, lotCode: string): Bag[] {
  return db.bags.filter((b) => b.lotCode === lotCode).sort((a, b) => a.seq - b.seq);
}

export function lotRemainingG(db: DemoDb, lotCode: string): number {
  return db.bags.reduce((s, b) => (b.lotCode === lotCode && b.status !== BagStatus.CONSUMED ? s + b.remainingG : s), 0);
}

export function findBagByQr(db: DemoDb, raw: string): Bag | undefined {
  const code = raw.trim().toUpperCase();
  return db.bags.find((b) => b.qr === code);
}

/** Đã dán tem xong mọi bao của lô (không còn bao CREATED) — BR-QR-04. */
function labelingDone(db: DemoDb, lotCode: string): boolean {
  const bags = db.bags.filter((b) => b.lotCode === lotCode);
  return bags.length > 0 && !bags.some((b) => b.status === BagStatus.CREATED);
}

/** T3: lô kho chờ bóc tách hoặc còn bao chờ xác nhận dán tem (BR-QR-01…04). */
export function splitQueue(db: DemoDb): Lot[] {
  return db.lots.filter((l) => l.status === LotStatus.CREATED && (!l.split || !labelingDone(db, l.lotCode)));
}

/** T4: lô đã dán tem đủ, chờ Thủ kho 2 quét kiểm chéo lần 2 (BR-QR-04). */
export function crossCheckQueue(db: DemoDb): Lot[] {
  return db.lots.filter((l) => l.status === LotStatus.CREATED && l.split && labelingDone(db, l.lotCode));
}

/** T6: lô Biệt trữ chờ QC, lô chờ lâu nhất trước. */
export function qcQueue(db: DemoDb): Lot[] {
  return db.lots.filter((l) => l.status === LotStatus.QUARANTINE).sort((a, b) => (a.quarantineSince ?? '').localeCompare(b.quarantineSince ?? ''));
}

/** Số ngày lô nằm Biệt trữ chờ QC (BR-JOB-03). */
export function qcWaitingDays(lot: Lot): number {
  return lot.quarantineSince ? daysBetween(lot.quarantineSince, DEMO_TODAY) : 0;
}

type Candidate = Bag & FefoCandidate;
const asCandidate = (b: Bag): Candidate => ({ ...b, seqNo: b.seq, remainingWeightG: b.remainingG });

/** Mọi bao (mọi trạng thái) của 1 nguyên liệu, dạng ứng viên FEFO. */
function materialCandidates(db: DemoDb, materialName: string): Candidate[] {
  const lots = new Set(db.lots.filter((l) => l.materialName === materialName).map((l) => l.lotCode));
  return db.bags.filter((b) => lots.has(b.lotCode)).map(asCandidate);
}

/** 1 nguyên liệu của 1 lô pha chế trong 1 lệnh — đơn vị xuất kho (T7) và cân (T8). */
export interface IssueContext {
  orderCode: string;
  batchNo: number;
  materialName: string;
}

/** Phiếu xuất (T7) cho đúng lệnh/lô pha chế/nguyên liệu, theo thứ tự xuất. */
export function issuesFor(db: DemoDb, ctx: IssueContext): IssueRecord[] {
  return db.issues.filter((i) => i.orderCode === ctx.orderCode && i.batchNo === ctx.batchNo && i.materialName === ctx.materialName).reverse();
}

/** Bao xuất được theo FEFO (BR-FEFO-01/02); có `ctx` → bỏ các bao đã xuất cho đúng lệnh/lô/NL đó. */
export function fefoBagsFor(db: DemoDb, materialName: string, ctx?: Omit<IssueContext, 'materialName'>): Candidate[] {
  const issued = new Set(ctx ? issuesFor(db, { ...ctx, materialName }).map((i) => i.bagQr) : []);
  return sortFefo(materialCandidates(db, materialName).filter((b) => !issued.has(b.qr)), DEMO_TODAY);
}

function dispensingItemOf(db: DemoDb, ctx: IssueContext): DispensingItem | undefined {
  return db.orders.find((o) => o.code === ctx.orderCode)?.batches.find((b) => b.no === ctx.batchNo)?.items.find((i) => i.materialName === ctx.materialName);
}

/**
 * NL của lô pha chế đã đủ: đã cân ở T8, hoặc các bao đã xuất ở T7 đủ định mức (cân gộp nhiều bao — BR-SPL-01).
 */
export function isMaterialIssued(db: DemoDb, ctx: IssueContext): boolean {
  const item = dispensingItemOf(db, ctx);
  if (!item) return false;
  if (item.actualG !== undefined) return true;
  const qrs = new Set(issuesFor(db, ctx).map((i) => i.bagQr));
  if (qrs.size === 0) return false;
  const bags = db.bags.filter((b) => qrs.has(b.qr)).map((b) => ({ id: b.id, remainingWeightG: b.remainingG }));
  return allocateWeight(item.standardG, bags) !== null;
}

/** Ngoại lệ đã được dùng để xuất bao. */
export function isOverrideUsed(db: DemoDb, overrideId: string): boolean {
  return db.issues.some((i) => i.overrideId === overrideId);
}

/** Ngoại lệ còn ý nghĩa: lô pha chế đang cân và NL chưa xuất đủ. */
export function isOverrideActive(db: DemoDb, o: OverrideRequest): boolean {
  const batch = db.orders.find((x) => x.code === o.orderCode)?.batches.find((b) => b.no === o.batchNo);
  return batch?.status === BatchStatus.DISPENSING && !isMaterialIssued(db, o) && !isOverrideUsed(db, o.id);
}

/** Lệnh đã phát hành + lô pha chế đang cân — điều kiện để xuất/cân (docs/03 §4). */
function dispensingBatch(db: DemoDb, orderCode: string, batchNo: number): { order: ProductionOrder; batch: Batch } {
  const order = findOrder(db, orderCode);
  if (order.status !== 'RELEASED') fail('INVALID_STATE_TRANSITION', 'Lệnh sản xuất chưa phát hành', 409);
  const batch = order.batches.find((b) => b.no === batchNo) ?? fail('NOT_FOUND', 'Không tìm thấy lô pha chế', 404);
  if (batch.status !== BatchStatus.DISPENSING) fail('INVALID_STATE_TRANSITION', `Lô pha chế ${batchNo} không ở trạng thái đang cân`, 409);
  return { order, batch };
}

// ---------------- Receiving (Nhóm 2) ----------------
export const demoReceiving = {
  async addImage(code: string, image: DocImage & { previewUrl?: string }, actor: SessionUser) {
    requireRole(actor, CAN.portCheck);
    const stored: DocImage = { ...image, previewUrl: undefined };
    try {
      await mutate((db) => {
        const r = findReceipt(db, code);
        if (r.status !== ReceiptStatus.DRAFT) fail('INVALID_STATE_TRANSITION', 'Phiếu đã chốt — không thêm ảnh', 409);
        r.images.push(stored);
        audit(db, actor, AuditAction.UPDATE, 'receipt_images', image.id, `Thêm ảnh ${image.kind} vào ${code}`);
      }, 150);
    } catch (e) {
      if (image.previewUrl) URL.revokeObjectURL(image.previewUrl);
      throw e;
    }
    if (image.previewUrl) localPreviews.set(image.id, image.previewUrl);
  },

  /** Bỏ ảnh khỏi phiên (chưa chốt): bản ghi chuyển sang `deletedImages` kèm deletedAt — không xóa vật lý (BR-AUDIT-02). */
  async removeImage(code: string, imageId: string, actor: SessionUser) {
    requireRole(actor, CAN.portCheck);
    await mutate((db) => {
      const r = findReceipt(db, code);
      if (r.status !== ReceiptStatus.DRAFT) fail('INVALID_STATE_TRANSITION', 'Phiếu đã chốt — không bỏ ảnh', 409);
      const image = r.images.find((i) => i.id === imageId) ?? fail('NOT_FOUND', 'Không tìm thấy ảnh', 404);
      r.images = r.images.filter((i) => i.id !== imageId);
      db.deletedImages.push({ ...image, receiptCode: code, deletedAt: nowIso(), deletedBy: actor.fullName });
      audit(db, actor, AuditAction.UPDATE, 'receipt_images', imageId, `Bỏ ảnh khỏi ${code} (soft delete)`, { deletedAt: null }, { deletedAt: 'set' });
    }, 150);
    revokePreview(imageId);
  },

  /**
   * Nhận dạng AI — DEMO: trả kết quả mẫu cố định theo phiếu, có trường độ tin cậy thấp để
   * trình diễn BR-RCV-03. Backend thật: POST /receipts/:id/ocr (Gemini/OpenAI Vision).
   * Kết quả mới thay bản nháp đối soát cũ (người dùng đối soát lại theo kết quả mới).
   */
  async runOcr(code: string, actor: SessionUser) {
    requireRole(actor, CAN.portCheck);
    return mutate((db) => {
      const r = findReceipt(db, code);
      if (r.status !== ReceiptStatus.DRAFT) fail('INVALID_STATE_TRANSITION', 'Phiếu đã chốt — không nhận dạng lại', 409);
      if (r.images.length === 0) fail('VALIDATION_ERROR', 'Cần ít nhất 1 ảnh chứng từ', 400);
      r.ocr = {
        lotCode: { value: 'LM-2611-208', confidence: 0.96 },
        materialName: { value: 'Lactose monohydrat', confidence: 0.94 },
        bagCount: { value: '16', confidence: 0.78 },
        packagingSpec: { value: '25 kg/bao', confidence: 0.9 },
        mfgDate: { value: '2026-11-04', confidence: 0.88 },
        expDate: { value: '2028-11-03', confidence: 0.64 },
      };
      const hadDraft = r.confirmed !== null;
      r.confirmed = null;
      audit(db, actor, AuditAction.UPDATE, 'receipts', code, `Nhận dạng AI (OCR) — lưu raw_ocr_json${hadDraft ? ', thay bản nháp đối soát' : ''}`, undefined, { ocrFields: 6 });
      return r.ocr;
    }, 1400);
  },

  async saveDraft(code: string, values: Record<OcrField, string>, actor: SessionUser) {
    requireRole(actor, CAN.portCheck);
    return mutate((db) => {
      const r = findReceipt(db, code);
      if (r.status !== ReceiptStatus.DRAFT) fail('INVALID_STATE_TRANSITION', 'Phiếu đã chốt', 409);
      r.confirmed = values;
      audit(db, actor, AuditAction.UPDATE, 'receipts', code, 'Lưu nháp đối soát OCR');
    });
  },

  /** BR-RCV-05 + BR-RCV-06: kiểm tra đủ trường, chặn ngày sai, chốt lớp 1 → đóng băng (kể cả khối lượng/bao). */
  async portConfirm(code: string, values: Record<OcrField, string>, actor: SessionUser) {
    requireRole(actor, CAN.portCheck);
    const missing = (Object.keys(values) as OcrField[]).filter((k) => !values[k]?.trim());
    if (missing.length) fail('VALIDATION_ERROR', `Thiếu thông tin: ${missing.join(', ')}`, 400, { fields: missing });
    if (!BAG_COUNT_PATTERN.test(values.bagCount.trim())) fail('VALIDATION_ERROR', 'Số bao phải là số nguyên dương', 400);
    const bagWeightG = bagWeightFromSpec(values.packagingSpec) ?? fail('VALIDATION_ERROR', 'Quy cách phải có dạng "<khối lượng>/bao", VD 25 kg/bao', 400);
    const errs = validateMfgExp(values.mfgDate, values.expDate, DEMO_TODAY);
    if (errs.mfg || errs.exp) fail('INVALID_DATE_RANGE', [errs.mfg, errs.exp].filter(Boolean).join('; '));
    return mutate((db) => {
      const r = findReceipt(db, code);
      if (r.status !== ReceiptStatus.DRAFT) fail('INVALID_STATE_TRANSITION', 'Phiếu đã chốt lớp 1', 409);
      r.confirmed = { ...values, bagCount: values.bagCount.trim() };
      r.bagWeightG = bagWeightG;
      r.status = ReceiptStatus.PORT_CONFIRMED;
      r.portConfirmedAt = nowIso();
      r.portConfirmedBy = actor.fullName;
      audit(db, actor, AuditAction.STATE_CHANGE, 'receipts', code, 'Chốt phiên kiểm hàng (lớp 1) — đóng băng thông tin gốc', { status: 'DRAFT' }, { status: 'PORT_CONFIRMED', bagWeightG });
    });
  },

  /** BR-RCV-07: khớp → tạo lô kho, khối lượng/bao lấy từ quy cách đã đóng băng ở lớp 1. */
  async warehouseConfirm(code: string, actualBagCount: number, actor: SessionUser) {
    requireRole(actor, CAN.warehouseConfirm);
    return mutate((db) => {
      const r = findReceipt(db, code);
      if (r.status !== ReceiptStatus.PORT_CONFIRMED || !r.confirmed) fail('INVALID_STATE_TRANSITION', 'Phiếu chưa chốt lớp 1', 409);
      if (actualBagCount !== Number(r.confirmed.bagCount)) fail('VALIDATION_ERROR', 'Số bao thực tế khác dự kiến — phải lập biên bản sai lệch', 422);
      const next = Math.max(...db.lots.map((l) => Number(l.lotCode.slice(-4)))) + 1;
      const lotCode = `LOT2026-${String(next).padStart(4, '0')}`;
      db.lots.unshift({
        lotCode,
        materialName: r.confirmed.materialName,
        supplier: r.supplier,
        packagingSpec: r.confirmed.packagingSpec,
        bagCount: actualBagCount,
        bagWeightG: r.bagWeightG,
        mfgDate: r.confirmed.mfgDate,
        expDate: r.confirmed.expDate,
        status: LotStatus.CREATED,
        receiptCode: code,
        createdAt: nowIso(),
        split: false,
      });
      r.status = ReceiptStatus.WAREHOUSE_CONFIRMED;
      r.actualBagCount = actualBagCount;
      r.warehouseConfirmedAt = nowIso();
      r.warehouseConfirmedBy = actor.fullName;
      r.lotCode = lotCode;
      audit(db, actor, AuditAction.STATE_CHANGE, 'receipts', code, `Xác nhận nhập kho lớp 2 → tạo ${lotCode}`, { status: 'PORT_CONFIRMED' }, { status: 'WAREHOUSE_CONFIRMED', lotCode });
      return lotCode;
    });
  },

  async reportDiscrepancy(code: string, actualBagCount: number, note: string, photoCount: number, actor: SessionUser) {
    requireRole(actor, CAN.warehouseConfirm);
    if (note.trim().length < 10) fail('VALIDATION_ERROR', 'Mô tả sai lệch tối thiểu 10 ký tự', 400);
    if (photoCount < 1) fail('VALIDATION_ERROR', 'Biên bản sai lệch phải kèm ảnh', 400);
    return mutate((db) => {
      const r = findReceipt(db, code);
      if (r.status !== ReceiptStatus.PORT_CONFIRMED) fail('INVALID_STATE_TRANSITION', 'Phiếu chưa chốt lớp 1', 409);
      r.status = ReceiptStatus.DISCREPANCY_REPORTED;
      r.actualBagCount = actualBagCount;
      r.discrepancyNote = note.trim();
      r.warehouseConfirmedAt = nowIso();
      r.warehouseConfirmedBy = actor.fullName;
      audit(db, actor, AuditAction.STATE_CHANGE, 'receipts', code, 'Lập biên bản sai lệch', { status: 'PORT_CONFIRMED' }, { status: 'DISCREPANCY_REPORTED', actualBagCount, photos: photoCount });
    });
  },
};

// ---------------- Kho QR (Nhóm 3) ----------------
export const demoWarehouse = {
  /** BR-QR-01/02: bóc tách lô → N bao 01/N…N/N, sinh mã QR. */
  async splitLot(lotCode: string, actor: SessionUser) {
    requireRole(actor, CAN.label);
    const lot = findLot(load(), lotCode);
    const hashes = await Promise.all(Array.from({ length: lot.bagCount }, (_, i) => demoShortHash(lotCode, i + 1, lot.bagCount)));
    return mutate((db) => {
      const l = findLot(db, lotCode);
      if (l.status !== LotStatus.CREATED || l.split) fail('INVALID_STATE_TRANSITION', 'Lô đã bóc tách', 409);
      if (l.bagCount !== hashes.length || l.bagCount < 1) fail('VALIDATION_ERROR', 'Số bao của lô không hợp lệ', 422);
      l.split = true;
      for (let i = 0; i < l.bagCount; i++) {
        db.bags.push({
          id: `${lotCode}#${i + 1}`,
          lotCode,
          seq: i + 1,
          total: l.bagCount,
          qr: formatBagQr(lotCode, i + 1, l.bagCount, hashes[i]),
          status: BagStatus.CREATED,
          initialG: l.bagWeightG,
          remainingG: l.bagWeightG,
          isOpened: false,
          location: 'Khu chờ duyệt C · Kệ C1-05',
          expDate: l.expDate,
        });
      }
      audit(db, actor, AuditAction.CREATE, 'stock_bags', lotCode, `Bóc tách ${lotCode} thành ${l.bagCount} bao`, undefined, { bags: l.bagCount });
    });
  },

  async markPrinted(lotCode: string, actor: SessionUser) {
    requireRole(actor, CAN.label);
    return mutate((db) => {
      const l = findLot(db, lotCode);
      if (!l.split) fail('INVALID_STATE_TRANSITION', 'Lô chưa bóc tách — chưa có tem để in', 409);
      l.labelsPrintedAt = nowIso();
      audit(db, actor, AuditAction.UPDATE, 'stock_lots', lotCode, `In tem ${l.bagCount} bao`);
    }, 200);
  },

  /** BR-QR-04 (Thủ kho 1): xác nhận đã dán tem → bao LABELED. */
  async confirmLabels(lotCode: string, photoCount: number, requirePhoto: boolean, actor: SessionUser) {
    requireRole(actor, CAN.label);
    if (requirePhoto && photoCount < 1) fail('VALIDATION_ERROR', 'Cấu hình bắt buộc chụp ảnh minh chứng dán tem', 400);
    return mutate((db) => {
      const bags = db.bags.filter((b) => b.lotCode === lotCode && b.status === BagStatus.CREATED);
      if (bags.length === 0) fail('INVALID_STATE_TRANSITION', 'Không còn bao chờ dán tem', 409);
      bags.forEach((b) => {
        b.status = BagStatus.LABELED;
        b.labelPhoto = photoCount > 0;
      });
      audit(db, actor, AuditAction.STATE_CHANGE, 'stock_bags', lotCode, `Xác nhận đã dán tem ${bags.length} bao`, { status: 'CREATED' }, { status: 'LABELED', photos: photoCount });
    });
  },

  /** BR-QR-04 (Thủ kho 2): quét từng QR — kiểm chéo lần 2. Không trễ để quét liên tục. */
  async crossCheckScan(lotCode: string, raw: string, actor: SessionUser): Promise<{ result: 'ok' | 'duplicate'; bag: Bag }> {
    requireRole(actor, CAN.crossCheck);
    const parsed = parseBagQr(raw);
    if (!parsed) fail('VALIDATION_ERROR', 'Mã không đúng định dạng QR bao', 400);
    if (parsed.lotCode !== lotCode) fail('BAG_LOCKED', `Bao không thuộc lô này (${parsed.lotCode})`, 409, { scannedLot: parsed.lotCode });
    return mutate((db) => {
      if (findLot(db, lotCode).status !== LotStatus.CREATED) fail('INVALID_STATE_TRANSITION', 'Lô đã hoàn tất kiểm chéo', 409);
      const bag = findBagByQr(db, raw) ?? fail('NOT_FOUND', 'Mã QR không có trong hệ thống (sai mã băm)', 404);
      if (bag.status === BagStatus.CROSS_CHECKED) return { result: 'duplicate' as const, bag };
      if (bag.status !== BagStatus.LABELED) fail('INVALID_STATE_TRANSITION', 'Bao chưa được xác nhận dán tem', 409);
      bag.status = BagStatus.CROSS_CHECKED;
      audit(db, actor, AuditAction.STATE_CHANGE, 'stock_bags', bag.qr, 'Quét kiểm chéo lần 2', { status: 'LABELED' }, { status: 'CROSS_CHECKED' });
      return { result: 'ok' as const, bag };
    }, 120);
  },

  /** BR-QR-04: chỉ lô CREATED đã bóc tách, dán tem xong mới được hoàn tất kiểm chéo. */
  async completeCrossCheck(lotCode: string, missingReason: string, actor: SessionUser) {
    requireRole(actor, CAN.crossCheck);
    return mutate((db) => {
      const l = findLot(db, lotCode);
      if (l.status !== LotStatus.CREATED || !l.split || !labelingDone(db, lotCode)) {
        fail('INVALID_STATE_TRANSITION', 'Lô không ở bước chờ kiểm chéo (đã hoàn tất hoặc chưa dán tem xong)', 409);
      }
      const bags = bagsOfLot(db, lotCode);
      const done = bags.filter((b) => b.status === BagStatus.CROSS_CHECKED).length;
      if (done < bags.length && missingReason.trim().length < OVERRIDE_REASON_MIN_LENGTH) {
        fail('VALIDATION_ERROR', `Còn thiếu ${bags.length - done} bao — cần lý do ≥ ${OVERRIDE_REASON_MIN_LENGTH} ký tự`, 400);
      }
      l.status = LotStatus.PENDING_APPROVAL;
      l.crossCheckNote = done < bags.length ? `Thiếu ${bags.length - done}/${bags.length} bao — ${missingReason.trim()}` : undefined;
      audit(db, actor, AuditAction.STATE_CHANGE, 'stock_lots', lotCode, `Hoàn tất kiểm chéo ${done}/${bags.length}`, { status: LotStatus.CREATED }, { status: LotStatus.PENDING_APPROVAL, missingReason: missingReason.trim() || null });
    });
  },

  /** BR-QC-01: Trưởng kho duyệt → Biệt trữ QC (Tem Vàng, khóa xuất). */
  async approveQuarantine(lotCode: string, actor: SessionUser) {
    requireRole(actor, CAN.approveQuarantine);
    return mutate((db) => {
      const l = findLot(db, lotCode);
      if (l.status !== LotStatus.PENDING_APPROVAL) fail('INVALID_STATE_TRANSITION', 'Lô không ở trạng thái chờ duyệt', 409);
      l.status = LotStatus.QUARANTINE;
      l.quarantineSince = DEMO_TODAY;
      db.bags.filter((b) => b.lotCode === lotCode && b.status === BagStatus.CROSS_CHECKED).forEach((b) => (b.status = BagStatus.QUARANTINE));
      audit(db, actor, AuditAction.STATE_CHANGE, 'stock_lots', lotCode, 'Duyệt chuyển biệt trữ QC (Tem Vàng)', { status: 'PENDING_APPROVAL' }, { status: 'QUARANTINE', qcLabel: 'VANG' });
    });
  },

  /** BR-QC-02 / BR-QC-03 */
  async qcDecide(lotCode: string, pass: boolean, note: string, actor: SessionUser) {
    requireRole(actor, CAN.qc);
    return mutate((db) => {
      const l = findLot(db, lotCode);
      if (l.status !== LotStatus.QUARANTINE) fail('INVALID_STATE_TRANSITION', 'Lô không ở trạng thái biệt trữ', 409);
      l.status = pass ? LotStatus.AVAILABLE : LotStatus.REJECTED;
      l.qcDecidedAt = nowIso();
      l.qcDecidedBy = actor.fullName;
      l.qcNote = note.trim() || undefined;
      db.bags
        .filter((b) => b.lotCode === lotCode && b.status === BagStatus.QUARANTINE)
        .forEach((b) => (b.status = pass ? BagStatus.AVAILABLE : BagStatus.REJECTED));
      audit(db, actor, AuditAction.STATE_CHANGE, 'stock_lots', lotCode, pass ? 'QC Đạt → Tem Xanh, mở khóa xuất' : 'QC Không đạt → Tem Đỏ, khóa vĩnh viễn', { status: 'QUARANTINE', qcLabel: 'VANG' }, { status: l.status, qcLabel: pass ? 'XANH' : 'DO' });
    });
  },
};

// ---------------- Xuất kho FEFO & ngoại lệ ----------------
export interface PickCheck {
  bag: Bag | undefined;
  result: FefoResult<Candidate>;
  /** Bao không thuộc nguyên liệu đang xuất */
  wrongMaterial: boolean;
  /** Bao đã xuất cho đúng lệnh/lô/NL này rồi */
  alreadyIssued: boolean;
}

export const demoIssue = {
  /** BR-FEFO-01/02: kiểm tra bao quét có đúng thứ tự không (bỏ qua các bao đã xuất cho cùng lô/NL). */
  checkPick(db: DemoDb, ctx: IssueContext, raw: string): PickCheck {
    const bag = findBagByQr(db, raw);
    const all = materialCandidates(db, ctx.materialName);
    const issued = new Set(issuesFor(db, ctx).map((i) => i.bagQr));
    const candidates = all.filter((b) => !issued.has(b.qr));
    return {
      bag,
      result: validatePick(candidates, bag?.id ?? '__none__', DEMO_TODAY),
      wrongMaterial: !!bag && !all.some((c) => c.id === bag.id),
      alreadyIssued: !!bag && issued.has(bag.qr),
    };
  },

  async confirmIssue(p: IssueContext & { bagQr: string; overrideId?: string }, actor: SessionUser) {
    requireRole(actor, CAN.issue);
    return mutate((db) => {
      const { order, batch } = dispensingBatch(db, p.orderCode, p.batchNo);
      const item = batch.items.find((i) => i.materialName === p.materialName) ?? fail('NOT_FOUND', 'Nguyên liệu không có trong BOM của lệnh', 404);
      if (item.actualG !== undefined || isMaterialIssued(db, p)) fail('INVALID_STATE_TRANSITION', 'Nguyên liệu đã xuất đủ định mức cho lô này', 409);
      const qr = p.bagQr.trim().toUpperCase();
      if (issuesFor(db, p).some((i) => i.bagQr === qr)) fail('INVALID_STATE_TRANSITION', 'Bao đã được xuất cho lô này', 409);
      if (p.overrideId) {
        const o = db.overrides.find((x) => x.id === p.overrideId);
        if (!o || o.status !== 'APPROVED') fail('FEFO_VIOLATION', 'Ngoại lệ chưa được Trưởng kho duyệt', 422);
        if (o.orderCode !== p.orderCode || o.batchNo !== p.batchNo || o.materialName !== p.materialName || o.pickedBagQr !== qr) {
          fail('VALIDATION_ERROR', 'Ngoại lệ không khớp bao / lệnh / lô pha chế', 422);
        }
        if (isOverrideUsed(db, o.id)) fail('INVALID_STATE_TRANSITION', 'Ngoại lệ đã được sử dụng', 409);
        // Ngoại lệ chỉ miễn THỨ TỰ FEFO; bao chờ QC / hỏng / hết hạn / đã hết vẫn bị khóa (BR-FEFO-02, BR-QC-01)
        const bag = findBagByQr(db, qr);
        if (!bag || !isIssuable(asCandidate(bag), DEMO_TODAY)) fail('BAG_LOCKED', FEFO_VIOLATION_TEXT.NOT_ISSUABLE, 409);
      } else {
        const r = demoIssue.checkPick(db, p, qr);
        if (!r.bag) fail('NOT_FOUND', 'Mã QR không có trong hệ thống', 404);
        if (r.wrongMaterial) fail('VALIDATION_ERROR', `Bao không phải nguyên liệu ${p.materialName}`, 422);
        if (!r.result.ok) fail('FEFO_VIOLATION', FEFO_VIOLATION_TEXT[r.result.violation], 422, { violation: r.result.violation });
      }
      db.issues.unshift({ id: newId('iss'), orderCode: p.orderCode, batchNo: p.batchNo, materialName: p.materialName, bagQr: qr, overrideId: p.overrideId, by: actor.fullName, at: nowIso() });
      audit(db, actor, p.overrideId ? AuditAction.OVERRIDE : AuditAction.CREATE, 'stock_issues', qr, `Xuất bao cho ${order.code} lô pha chế ${batch.no}`, undefined, { override: p.overrideId ?? null });
    });
  },

  /**
   * BR-FEFO-03: lý do ≥ 20 ký tự, gửi Trưởng kho. Server tự xác định vi phạm — chỉ bao SAI THỨ TỰ
   * mới được xin ngoại lệ; bao không được phép xuất (BR-FEFO-02) thì không.
   */
  async requestOverride(p: IssueContext & { bagQr: string; reason: string }, actor: SessionUser) {
    requireRole(actor, CAN.issue);
    if (!isOverrideReasonValid(p.reason)) fail('OVERRIDE_REASON_TOO_SHORT', `Lý do phải có ít nhất ${OVERRIDE_REASON_MIN_LENGTH} ký tự`, 422);
    return mutate((db) => {
      const { batch } = dispensingBatch(db, p.orderCode, p.batchNo);
      const item = batch.items.find((i) => i.materialName === p.materialName) ?? fail('NOT_FOUND', 'Nguyên liệu không có trong BOM của lệnh', 404);
      if (item.actualG !== undefined || isMaterialIssued(db, p)) fail('INVALID_STATE_TRANSITION', 'Nguyên liệu đã xuất đủ định mức cho lô này', 409);
      const open = db.overrides.some(
        (o) => o.orderCode === p.orderCode && o.batchNo === p.batchNo && o.materialName === p.materialName && (o.status === 'PENDING' || (o.status === 'APPROVED' && !isOverrideUsed(db, o.id))),
      );
      if (open) fail('INVALID_STATE_TRANSITION', 'Đã có yêu cầu ngoại lệ đang chờ duyệt hoặc chưa sử dụng cho nguyên liệu này', 409);
      const r = demoIssue.checkPick(db, p, p.bagQr);
      if (!r.bag) fail('NOT_FOUND', 'Mã QR không có trong hệ thống', 404);
      if (r.wrongMaterial) fail('VALIDATION_ERROR', `Bao không phải nguyên liệu ${p.materialName}`, 422);
      if (r.alreadyIssued) fail('INVALID_STATE_TRANSITION', 'Bao đã được xuất cho lô này', 409);
      if (r.result.ok) fail('VALIDATION_ERROR', 'Bao đúng thứ tự FEFO — không cần xin ngoại lệ', 422);
      if (r.result.violation === 'NOT_ISSUABLE') fail('BAG_LOCKED', FEFO_VIOLATION_TEXT.NOT_ISSUABLE, 409);
      const id = newId('ovr');
      db.overrides.unshift({
        id,
        orderCode: p.orderCode,
        batchNo: p.batchNo,
        materialName: p.materialName,
        lotCode: r.bag.lotCode,
        pickedBagQr: r.bag.qr,
        expectedBagQr: r.result.expected?.qr ?? '—',
        violation: r.result.violation,
        reason: p.reason.trim(),
        requestedAt: nowIso(),
        status: 'PENDING',
        requestedBy: actor.fullName,
      });
      audit(db, actor, AuditAction.CREATE, 'override_requests', id, `Xin duyệt ngoại lệ xuất kho ${r.bag.lotCode}`, undefined, { status: 'PENDING', violation: r.result.violation });
      return id;
    });
  },

  /** BR-FEFO-03: Trưởng kho duyệt/từ chối. Không duyệt khi NL đã xuất đủ (yêu cầu hết hiệu lực — chỉ còn từ chối). */
  async decideOverride(id: string, approve: boolean, note: string, actor: SessionUser) {
    requireRole(actor, CAN.decideOverride);
    return mutate((db) => {
      const o = db.overrides.find((x) => x.id === id) ?? fail('NOT_FOUND', 'Không tìm thấy yêu cầu', 404);
      if (o.status !== 'PENDING') fail('INVALID_STATE_TRANSITION', 'Yêu cầu đã được xử lý', 409);
      if (approve && isMaterialIssued(db, o)) fail('INVALID_STATE_TRANSITION', 'Nguyên liệu đã xuất đủ — yêu cầu không còn hiệu lực, chỉ có thể từ chối', 409);
      o.status = approve ? 'APPROVED' : 'REJECTED';
      o.decidedBy = actor.fullName;
      o.decidedAt = nowIso();
      o.decisionNote = note.trim() || undefined;
      audit(db, actor, AuditAction.OVERRIDE, 'override_requests', id, approve ? 'Duyệt ngoại lệ xuất kho' : 'Từ chối ngoại lệ xuất kho', { status: 'PENDING' }, { status: o.status });
    });
  },
};

// ---------------- Sản xuất (Nhóm 4) ----------------
export const demoProduction = {
  /**
   * Bao dùng để cân: ưu tiên các bao Thủ kho đã xuất cho đúng lệnh/lô/NL ở T7 (kể cả bao ngoại lệ đã duyệt),
   * phần còn thiếu lấy tiếp theo thứ tự FEFO (BR-SPL-01).
   */
  plan(db: DemoDb, materialName: string, requiredG: number, ctx?: { orderCode: string; batchNo: number }): { bags: Bag[]; allocation: BagAllocation[] | null } {
    const fefo = fefoBagsFor(db, materialName);
    const issuedQr = ctx ? [...new Set(issuesFor(db, { ...ctx, materialName }).map((i) => i.bagQr))] : [];
    const issued = issuedQr.map((qr) => fefo.find((b) => b.qr === qr)).filter((b): b is Candidate => !!b);
    const bags = [...issued, ...fefo.filter((b) => !issuedQr.includes(b.qr))];
    return { bags, allocation: allocateWeight(requiredG, bags.map((b) => ({ id: b.id, remainingWeightG: b.remainingG }))) };
  },

  /**
   * Ghi cân 1 NL — mọi bao cập nhật trong 1 lần ghi (tương ứng 1 transaction ACID ở Backend, BR-SPL-01).
   * `verifiedBagIds`: các bao Thủ kho đã quét xác nhận ở T8 — phải khớp kế hoạch lấy bao lúc ghi.
   */
  async dispense(orderCode: string, batchNo: number, itemIndex: number, actualG: number, verifiedBagIds: readonly string[], actor: SessionUser) {
    requireRole(actor, CAN.dispense);
    return mutate((db) => {
      const { order, batch } = dispensingBatch(db, orderCode, batchNo);
      const item = batch.items[itemIndex] ?? fail('NOT_FOUND', 'Không tìm thấy nguyên liệu trong lô pha chế', 404);
      if (item.actualG !== undefined) fail('INVALID_STATE_TRANSITION', 'Nguyên liệu đã cân', 409);
      if (!isWithinRange(actualG, item.minG, item.maxG)) fail('WEIGHT_OUT_OF_TOLERANCE', 'Khối lượng ngoài dung sai cho phép', 422);
      const { allocation } = demoProduction.plan(db, item.materialName, actualG, { orderCode, batchNo });
      if (!allocation) fail('INSUFFICIENT_BAG_WEIGHT', 'Tổng khối lượng còn lại của các bao không đủ định mức', 422);
      const verified = new Set(verifiedBagIds);
      if (allocation.some((a) => !verified.has(a.bagId))) fail('VALIDATION_ERROR', 'Danh sách bao cần lấy đã thay đổi — quét xác nhận lại các bao', 409);
      item.usages = allocation.map((a) => {
        const bag = db.bags.find((b) => b.id === a.bagId) ?? fail('NOT_FOUND', 'Không tìm thấy bao', 404);
        const before = { status: bag.status, remainingG: bag.remainingG };
        try {
          assertWeightGram(bag.remainingG - a.takeG, 'remainingG'); // CHECK (remaining_weight_g >= 0) — docs/03 §5
        } catch {
          fail('INSUFFICIENT_BAG_WEIGHT', `Bao ${bag.qr} không đủ khối lượng`, 422);
        }
        bag.remainingG -= a.takeG;
        bag.isOpened = bag.remainingG > 0;
        bag.status = bag.remainingG === 0 ? BagStatus.CONSUMED : BagStatus.IN_USE;
        audit(db, actor, AuditAction.STATE_CHANGE, 'stock_bags', bag.qr, `Lấy ${a.takeG} g cho ${orderCode} lô ${batchNo}/${order.batchCount}`, before, { status: bag.status, remainingG: bag.remainingG });
        return { bagQr: bag.qr, lotCode: bag.lotCode, takeG: a.takeG };
      });
      item.actualG = actualG;
      item.weighedAt = nowIso();
      item.weighedBy = actor.fullName;
      audit(db, actor, AuditAction.UPDATE, 'batch_dispensing_items', `${orderCode}/${batchNo}/${itemIndex + 1}`, `Cân ${item.materialName}: ${actualG} g`, { actualG: null }, { actualG });
      if (batch.items.every((i) => i.actualG !== undefined)) {
        batch.status = BatchStatus.DISPENSED;
        audit(db, actor, AuditAction.STATE_CHANGE, 'production_batches', `${orderCode}/${batchNo}`, `Đủ ${batch.items.length} nguyên liệu`, { status: BatchStatus.DISPENSING }, { status: BatchStatus.DISPENSED });
      }
    });
  },

  /**
   * BR-PRD-03: Đủ 4 NL → Khâu phụ → Đóng gói → cấp mã lô TP (docs/03 §4). Màn T8 có 1 nút
   * "Hoàn tất đóng gói & cấp mã lô TP" — ghi đủ 2 bước chuyển SUB_PROCESS → PACKAGING → COMPLETED.
   */
  async advance(orderCode: string, batchNo: number, actor: SessionUser) {
    requireRole(actor, CAN.dispense);
    return mutate((db) => {
      const order = findOrder(db, orderCode);
      if (order.status !== 'RELEASED') fail('INVALID_STATE_TRANSITION', 'Lệnh sản xuất chưa phát hành', 409);
      const batch = order.batches.find((b) => b.no === batchNo) ?? fail('NOT_FOUND', 'Không tìm thấy lô', 404);
      const move = (b: Batch, to: BatchStatus, summary: string, extra?: AuditEntry['after']) => {
        const from = b.status;
        b.status = to;
        audit(db, actor, AuditAction.STATE_CHANGE, 'production_batches', `${orderCode}/${b.no}`, summary, { status: from }, { status: to, ...extra });
      };
      if (batch.status === BatchStatus.DISPENSED) {
        move(batch, BatchStatus.SUB_PROCESS, 'Chuyển Khâu phụ');
        return undefined;
      }
      if (batch.status !== BatchStatus.SUB_PROCESS && batch.status !== BatchStatus.PACKAGING) fail('INVALID_STATE_TRANSITION', 'Lô chưa cân đủ 4 nguyên liệu', 409);
      if (batch.status === BatchStatus.SUB_PROCESS) move(batch, BatchStatus.PACKAGING, 'Chuyển Đóng gói');
      const fgLotCode = `TP2026-${orderCode.slice(-3)}-${String(batchNo).padStart(2, '0')}`;
      batch.fgLotCode = fgLotCode;
      batch.completedAt = nowIso();
      move(batch, BatchStatus.COMPLETED, `Hoàn tất đóng gói, cấp mã ${fgLotCode}`, { fgLotCode });
      const next = order.batches.find((b) => b.no === batchNo + 1);
      if (next && next.status === BatchStatus.PLANNED) move(next, BatchStatus.DISPENSING, `Bắt đầu cân lô ${next.no}/${order.batchCount}`);
      return fgLotCode;
    });
  },

  async saveOrder(draft: { code?: string; productName: string; bom: ProductionOrder['bom'] }, release: boolean, actor: SessionUser) {
    requireRole(actor, CAN.orders);
    // Kiểm tra lại phía "server" — không tin dữ liệu form (BR-PRD-01/02, BR-WGT-01)
    const v = validateBom(draft.productName, draft.bom, release);
    if (bomHasErrors(v)) fail('VALIDATION_ERROR', v.form ?? v.product ?? Object.values(v.rows)[0], 400);
    return mutate((db) => {
      const existing = draft.code ? db.orders.find((o) => o.code === draft.code) : undefined;
      if (existing && existing.status !== 'DRAFT') fail('INVALID_STATE_TRANSITION', 'Lệnh đã phát hành — không sửa', 409);
      const code = existing?.code ?? `LSX-2026-${String(Math.max(...db.orders.map((o) => Number(o.code.slice(-3)))) + 1).padStart(3, '0')}`;
      const order: ProductionOrder = existing ?? {
        code, productName: draft.productName, status: 'DRAFT', batchCount: BATCHES_PER_ORDER, bom: [], batches: [], createdBy: actor.fullName, createdAt: nowIso(),
      };
      order.productName = draft.productName;
      order.bom = draft.bom;
      if (release) {
        order.status = 'RELEASED';
        order.releasedAt = nowIso();
        order.batches = Array.from({ length: order.batchCount }, (_, i) => ({
          no: i + 1,
          status: i === 0 ? BatchStatus.DISPENSING : BatchStatus.PLANNED,
          items: order.bom.map((b) => ({ ...b, usages: [] })),
        }));
      }
      if (!existing) db.orders.unshift(order);
      audit(db, actor, release ? AuditAction.STATE_CHANGE : existing ? AuditAction.UPDATE : AuditAction.CREATE, 'production_orders', code, release ? `Phát hành lệnh sản xuất (${BATCHES_PER_ORDER} lô)` : 'Lưu nháp lệnh sản xuất', undefined, { status: order.status, materials: order.bom.length });
      return code;
    });
  },
};

// ---------------- Quản trị ----------------
export const demoAdmin = {
  /** Trả key đầy đủ 1 lần duy nhất; chỉ lưu prefix (Backend lưu hash). */
  async createApiKey(name: string, actor: SessionUser): Promise<string> {
    requireRole(actor, CAN.admin);
    const bytes = crypto.getRandomValues(new Uint8Array(24));
    const secret = Array.from(bytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 32);
    const full = `hgw_demo_${secret}`;
    await mutate((db) => {
      const id = newId('k');
      db.apiKeys.unshift({ id, name: name.trim(), prefix: full.slice(0, 13), createdAt: nowIso(), createdBy: actor.fullName });
      audit(db, actor, AuditAction.CREATE, 'api_keys', id, `Tạo API Key "${name.trim()}" (chỉ đọc)`);
    });
    return full;
  },

  async revokeApiKey(id: string, actor: SessionUser) {
    requireRole(actor, CAN.admin);
    return mutate((db) => {
      const k = db.apiKeys.find((x) => x.id === id) ?? fail('NOT_FOUND', 'Không tìm thấy key', 404);
      if (k.revokedAt) fail('INVALID_STATE_TRANSITION', 'Key đã thu hồi', 409);
      k.revokedAt = nowIso();
      audit(db, actor, AuditAction.STATE_CHANGE, 'api_keys', id, `Thu hồi API Key "${k.name}"`, { revoked: false }, { revoked: true });
    });
  },

  logSessionClose(username: string, actor: SessionUser) {
    requireRole(actor, CAN.admin);
    void mutate((db) => {
      audit(db, actor, AuditAction.STATE_CHANGE, 'work_sessions', username, `Đóng phiên làm việc của ${username}`, { status: 'ACTIVE' }, { status: 'CLOSED' });
    }, 0);
  },

  /** Khôi phục dữ liệu demo ban đầu (không ảnh hưởng dữ liệu thật). */
  reset() {
    [...localPreviews.keys()].forEach(revokePreview);
    commit(seed());
  },
};
