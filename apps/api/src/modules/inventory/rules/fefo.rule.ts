import { BagStatus } from '../../../common/enums';
import { ISSUABLE_BAG_STATUSES } from './bag-state.rule';

export interface FefoCandidate {
  id: string;
  seqNo: number;
  /** YYYY-MM-DD */
  expDate: string;
  remainingWeightG: number;
  isOpened: boolean;
  status: BagStatus;
}

export type FefoViolation = 'OPEN_BAG_FIRST' | 'FEFO_VIOLATION' | 'SEQUENCE_VIOLATION' | 'NOT_ISSUABLE';

export type FefoResult =
  | { ok: true; expected: FefoCandidate }
  | { ok: false; violation: FefoViolation; expected: FefoCandidate | null };

/** Bao đủ điều kiện xuất: đúng trạng thái, còn hàng, chưa quá hạn (BR-FEFO-02). */
export function isIssuable(bag: FefoCandidate, today: string): boolean {
  return (
    ISSUABLE_BAG_STATUSES.includes(bag.status) && bag.remainingWeightG > 0 && bag.expDate >= today
  );
}

/**
 * BR-FEFO-01 — thứ tự ưu tiên 3 tầng:
 *   (1) bao dùng dở  →  (2) HSD gần nhất (FEFO)  →  (3) số bao nhỏ nhất (tuần tự)
 * Hàm thuần (pure), dễ test. `today` dạng YYYY-MM-DD (giờ VN) do caller truyền vào.
 */
export function sortFefo(bags: FefoCandidate[], today: string): FefoCandidate[] {
  return bags
    .filter((b) => isIssuable(b, today))
    .sort((a, b) => {
      if (a.isOpened !== b.isOpened) return a.isOpened ? -1 : 1;
      if (a.expDate !== b.expDate) return a.expDate < b.expDate ? -1 : 1;
      return a.seqNo - b.seqNo;
    });
}

export function suggestNextBag(bags: FefoCandidate[], today: string): FefoCandidate | null {
  return sortFefo(bags, today)[0] ?? null;
}

/**
 * Kiểm tra bao người dùng định lấy có đúng thứ tự không.
 * Nếu sai → trả violation cụ thể để UI hiện đúng lý do & cho phép "Xin duyệt ngoại lệ" (BR-FEFO-03).
 */
export function validatePick(bags: FefoCandidate[], pickedId: string, today: string): FefoResult {
  const sorted = sortFefo(bags, today);
  const expected = sorted[0] ?? null;
  const picked = bags.find((b) => b.id === pickedId);

  if (!picked || !isIssuable(picked, today)) {
    return { ok: false, violation: 'NOT_ISSUABLE', expected };
  }
  if (!expected) return { ok: false, violation: 'NOT_ISSUABLE', expected: null };
  if (picked.id === expected.id) return { ok: true, expected };

  if (expected.isOpened && !picked.isOpened) {
    return { ok: false, violation: 'OPEN_BAG_FIRST', expected };
  }
  if (picked.expDate !== expected.expDate) {
    return { ok: false, violation: 'FEFO_VIOLATION', expected };
  }
  return { ok: false, violation: 'SEQUENCE_VIOLATION', expected };
}
