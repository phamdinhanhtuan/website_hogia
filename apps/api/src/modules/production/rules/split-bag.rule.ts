import { ErrorCode } from '../../../common/constants/error-codes';
import { AppException } from '../../../common/utils/app.exception';
import { assertWeightGram } from '../../../common/utils/weight.util';

export interface BagForAllocation {
  id: string;
  remainingWeightG: number;
}

export interface BagAllocation {
  bagId: string;
  takeG: number;
  /** true nếu lấy hết bao → chuyển trạng thái CONSUMED */
  consumed: boolean;
}

/**
 * BR-SPL-01 — Cân gộp đa bao (Split-Bag).
 * Bao dùng dở không đủ định mức → lấy HẾT phần còn lại của bao trước (CONSUMED),
 * rồi lấy bù phần thiếu từ bao kế tiếp.  VD cần 19 kg: bao 01 còn 6 kg + bao 02 lấy 13 kg.
 *
 * Hàm thuần: chỉ TÍNH kế hoạch. Việc ghi DB (trừ khối lượng, đổi trạng thái, ghi dispensing_bag_usages)
 * phải do service thực hiện trong 1 TRANSACTION ACID, khóa bao bằng SELECT ... FOR UPDATE.
 *
 * @param requiredG  khối lượng cần lấy (gram)
 * @param bags       các bao theo ĐÚNG thứ tự FEFO (đã sort bởi fefo.rule)
 * @throws INSUFFICIENT_BAG_WEIGHT nếu tổng tồn không đủ
 */
export function allocateWeight(requiredG: number, bags: BagForAllocation[]): BagAllocation[] {
  assertWeightGram(requiredG, 'requiredG');
  if (requiredG === 0) return [];

  const result: BagAllocation[] = [];
  let remaining = requiredG;

  for (const bag of bags) {
    if (remaining === 0) break;
    assertWeightGram(bag.remainingWeightG, `bag(${bag.id}).remainingWeightG`);
    if (bag.remainingWeightG === 0) continue;

    const takeG = Math.min(remaining, bag.remainingWeightG);
    result.push({ bagId: bag.id, takeG, consumed: takeG === bag.remainingWeightG });
    remaining -= takeG;
  }

  if (remaining > 0) {
    throw new AppException(
      ErrorCode.INSUFFICIENT_BAG_WEIGHT,
      'Tổng khối lượng còn lại của các bao không đủ định mức',
      { requiredG, shortfallG: remaining },
    );
  }
  return result;
}
