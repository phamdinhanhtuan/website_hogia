/**
 * Quy tắc nghiệp vụ dùng cho GIAO DIỆN (gợi ý, khóa nút, báo lỗi sớm) và cho dữ liệu demo.
 *
 * Bản gốc nằm ở Backend (apps/api/src/modules/<module>/rules/*.rule.ts) — các file đó import
 * @nestjs/common nên không đưa vào bundle trình duyệt được. Ở đây chép ĐÚNG thuật toán, cùng
 * ngưỡng (import trực tiếp từ common/constants/thresholds.ts của Backend). Backend vẫn là nơi
 * kiểm tra cuối cùng — frontend không thay thế validation phía server.
 */
import {
  NEAR_EXPIRY_DAYS,
  OCR_CONFIDENCE_DANGER_THRESHOLD,
  OCR_CONFIDENCE_THRESHOLD,
  OVERRIDE_REASON_MIN_LENGTH,
  QC_PENDING_WARNING_DAYS,
  BATCHES_PER_ORDER,
  MATERIALS_PER_BATCH,
} from '../../../api/src/common/constants/thresholds';
import { BagStatus } from '@/types/inventory';
import { isWithinTolerance, parseWeight } from '@/lib/weight';

export {
  NEAR_EXPIRY_DAYS,
  OCR_CONFIDENCE_DANGER_THRESHOLD,
  OCR_CONFIDENCE_THRESHOLD,
  OVERRIDE_REASON_MIN_LENGTH,
  QC_PENDING_WARNING_DAYS,
  BATCHES_PER_ORDER,
  MATERIALS_PER_BATCH,
};

// ---------- FEFO (inventory/rules/fefo.rule.ts) ----------
/** BR-FEFO-02: chỉ bao AVAILABLE / IN_USE được xuất (bag-state.rule.ts ISSUABLE_BAG_STATUSES). */
export const ISSUABLE_BAG_STATUSES: readonly BagStatus[] = [BagStatus.AVAILABLE, BagStatus.IN_USE];

export interface FefoCandidate {
  id: string;
  seqNo: number;
  expDate: string;
  remainingWeightG: number;
  isOpened: boolean;
  status: BagStatus;
}

export type FefoViolation = 'OPEN_BAG_FIRST' | 'FEFO_VIOLATION' | 'SEQUENCE_VIOLATION' | 'NOT_ISSUABLE';
export type FefoResult<T extends FefoCandidate> =
  | { ok: true; expected: T }
  | { ok: false; violation: FefoViolation; expected: T | null };

export function isIssuable(bag: FefoCandidate, today: string): boolean {
  return ISSUABLE_BAG_STATUSES.includes(bag.status) && bag.remainingWeightG > 0 && bag.expDate >= today;
}

/** BR-FEFO-01: (1) bao dùng dở → (2) HSD gần nhất → (3) số bao nhỏ nhất. */
export function sortFefo<T extends FefoCandidate>(bags: T[], today: string): T[] {
  return bags
    .filter((b) => isIssuable(b, today))
    .sort((a, b) => {
      if (a.isOpened !== b.isOpened) return a.isOpened ? -1 : 1;
      if (a.expDate !== b.expDate) return a.expDate < b.expDate ? -1 : 1;
      return a.seqNo - b.seqNo;
    });
}

export function validatePick<T extends FefoCandidate>(bags: T[], pickedId: string, today: string): FefoResult<T> {
  const sorted = sortFefo(bags, today);
  const expected = sorted[0] ?? null;
  const picked = bags.find((b) => b.id === pickedId);
  if (!picked || !isIssuable(picked, today)) return { ok: false, violation: 'NOT_ISSUABLE', expected };
  if (!expected) return { ok: false, violation: 'NOT_ISSUABLE', expected: null };
  if (picked.id === expected.id) return { ok: true, expected };
  if (expected.isOpened && !picked.isOpened) return { ok: false, violation: 'OPEN_BAG_FIRST', expected };
  if (picked.expDate !== expected.expDate) return { ok: false, violation: 'FEFO_VIOLATION', expected };
  return { ok: false, violation: 'SEQUENCE_VIOLATION', expected };
}

export const FEFO_VIOLATION_TEXT: Record<FefoViolation, string> = {
  OPEN_BAG_FIRST: 'Phải dùng hết bao đang dùng dở trước',
  FEFO_VIOLATION: 'Bao này có HSD xa hơn bao cần lấy (FEFO)',
  SEQUENCE_VIOLATION: 'Cùng HSD nhưng chưa đến lượt số bao này',
  NOT_ISSUABLE: 'Bao không được phép xuất (chờ QC / hỏng / hết hạn / đã hết)',
};

/** Lý do ưu tiên hiển thị trên thẻ gợi ý (05-screens-tablet T7). */
export function fefoReason(bag: FefoCandidate): string {
  return bag.isOpened ? 'Bao dùng dở' : 'HSD gần nhất';
}

// ---------- Override (inventory/rules/override-reason.rule.ts) ----------
/** BR-FEFO-03: lý do ≥ 20 ký tự sau khi bỏ khoảng trắng đầu/cuối. */
export function overrideReasonLength(reason: string): number {
  return reason.trim().length;
}
export function isOverrideReasonValid(reason: string): boolean {
  return overrideReasonLength(reason) >= OVERRIDE_REASON_MIN_LENGTH;
}

// ---------- Split-Bag (production/rules/split-bag.rule.ts) ----------
export interface BagAllocation {
  bagId: string;
  takeG: number;
  consumed: boolean;
}
/** BR-SPL-01: lấy hết bao trước rồi cân bù từ bao kế tiếp. Trả null nếu tổng tồn không đủ. */
export function allocateWeight(
  requiredG: number,
  bags: { id: string; remainingWeightG: number }[],
): BagAllocation[] | null {
  if (!Number.isInteger(requiredG) || requiredG < 0) return null;
  const result: BagAllocation[] = [];
  let remaining = requiredG;
  for (const bag of bags) {
    if (remaining === 0) break;
    if (bag.remainingWeightG <= 0) continue;
    const takeG = Math.min(remaining, bag.remainingWeightG);
    result.push({ bagId: bag.id, takeG, consumed: takeG === bag.remainingWeightG });
    remaining -= takeG;
  }
  return remaining > 0 ? null : result;
}

/**
 * BR-PRD-02: dung sai cân [minG, maxG] (gram). Dùng đúng hàm của Backend (weight.util `isWithinTolerance`);
 * chỉ thêm bước chặn giá trị không phải số nguyên gram để giao diện không ném lỗi khi người dùng đang gõ.
 * Dạng % hay tuyệt đối còn chờ BA — docs/06 §G.4.
 */
export function isWithinRange(valueG: number, minG: number, maxG: number): boolean {
  return Number.isSafeInteger(valueG) && valueG >= 0 && isWithinTolerance(valueG, minG, maxG);
}

// ---------- Receiving (receiving/rules/receipt-validation.rule.ts) ----------
/** BR-RCV-05: NSX không lớn hơn hôm nay; HSD phải sau NSX. Trả lỗi theo từng trường. */
export function validateMfgExp(mfgDate: string, expDate: string, today: string): { mfg?: string; exp?: string } {
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  const errors: { mfg?: string; exp?: string } = {};
  if (!iso.test(mfgDate)) errors.mfg = 'Nhập ngày sản xuất (NSX)';
  else if (mfgDate > today) errors.mfg = 'Ngày sản xuất (NSX) không được lớn hơn ngày hiện tại';
  if (!iso.test(expDate)) errors.exp = 'Nhập hạn sử dụng (HSD)';
  else if (iso.test(mfgDate) && expDate <= mfgDate) errors.exp = 'Hạn sử dụng (HSD) phải sau ngày sản xuất (NSX)';
  return errors;
}

/**
 * Khối lượng 1 bao (gram) đọc từ quy cách đóng gói đã chốt, VD "25 kg/bao" → 25 000 (BR-RCV-06, BR-WGT-01).
 * docs/06 chưa quy định định dạng quy cách → chấp nhận "<số> <g|kg>/<đơn vị đóng gói>" (OPEN_QUESTIONS — định dạng quy cách).
 * Trả null nếu không đọc được hoặc bằng 0 — khi đó không được chốt phiên.
 */
export function bagWeightFromSpec(spec: string): number | null {
  const m = /^\s*(\d+(?:[.,]\d+)?\s*(?:kg|g))\s*\/\s*\S/i.exec(spec);
  if (!m) return null;
  try {
    const grams = parseWeight(m[1]);
    return grams > 0 ? grams : null;
  } catch {
    return null;
  }
}

/** BR-RCV-07: số bao là số nguyên dương. */
export const BAG_COUNT_PATTERN = /^[1-9]\d*$/;

/** BR-PRD-01: 20 lô/lệnh, 4 NL/lô (hằng số lấy từ thresholds.ts Backend). BR-PRD-02: định mức + dung sai. BR-WGT-01: số nguyên gram. */
export interface BomDraftRow {
  materialName: string;
  standardG: number | null;
  minG: number | null;
  maxG: number | null;
}

/** Lỗi theo từng dòng BOM (chỉ số dòng → thông báo). `release` = kiểm tra đủ điều kiện phát hành. */
export function validateBom(productName: string, rows: BomDraftRow[], release: boolean): { product?: string; rows: Record<number, string>; form?: string } {
  const out: { product?: string; rows: Record<number, string>; form?: string } = { rows: {} };
  if (!productName.trim()) out.product = 'Nhập tên sản phẩm';
  const names = rows.map((r) => r.materialName.trim()).filter(Boolean);
  rows.forEach((r, i) => {
    const filled = r.materialName.trim() || r.standardG !== null || r.minG !== null || r.maxG !== null;
    if (!filled && !release) return;
    if (!r.materialName.trim()) out.rows[i] = 'Chọn nguyên liệu';
    else if (names.filter((n) => n === r.materialName.trim()).length > 1) out.rows[i] = 'Nguyên liệu bị trùng';
    else if (r.standardG === null || r.minG === null || r.maxG === null) out.rows[i] = 'Nhập đủ định mức, min, max (gram)';
    else if (![r.standardG, r.minG, r.maxG].every((v) => Number.isInteger(v) && v > 0)) out.rows[i] = 'Khối lượng phải là số nguyên gram > 0';
    else if (!(r.minG <= r.standardG && r.standardG <= r.maxG)) out.rows[i] = 'Cần min ≤ định mức ≤ max';
  });
  if (release && rows.length !== MATERIALS_PER_BATCH) out.form = `BOM phải có đúng ${MATERIALS_PER_BATCH} nguyên liệu`;
  return out;
}

export function bomHasErrors(v: ReturnType<typeof validateBom>): boolean {
  return !!v.product || !!v.form || Object.keys(v.rows).length > 0;
}

/**
 * Thang cảnh báo dashboard 3 mức (BR-DSH-01). docs/06 chưa định nghĩa điều kiện từng mức →
 * dùng ĐỀ XUẤT của tài liệu BA (DOCX §10): Đỏ = hết hạn hoặc QC Không đạt; Cam = HSD < 30 ngày;
 * Vàng = HSD < 90 ngày hoặc chờ QC > 7 ngày. Trạng thái: PROPOSED — chờ Bên đặt hàng chốt (OPEN_QUESTIONS Q-DSH-01).
 */
export const DSH_ORANGE_EXPIRY_DAYS = 30;
