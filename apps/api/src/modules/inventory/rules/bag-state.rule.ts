import { BagStatus } from '../../../common/enums';
import { StateMachine } from '../../../common/utils/state-machine.util';

/**
 * State machine của bao lẻ (docs/03-database.md §4). Đối chiếu lại với tài liệu gốc của Bên Đặt hàng.
 * REJECTED / CONSUMED / EXPIRED là trạng thái cuối.
 */
export const BAG_TRANSITIONS: Record<BagStatus, readonly BagStatus[]> = {
  [BagStatus.CREATED]: [BagStatus.LABELED, BagStatus.DAMAGED],
  [BagStatus.LABELED]: [BagStatus.CROSS_CHECKED, BagStatus.DAMAGED],
  [BagStatus.CROSS_CHECKED]: [BagStatus.QUARANTINE, BagStatus.DAMAGED],
  [BagStatus.QUARANTINE]: [BagStatus.AVAILABLE, BagStatus.REJECTED, BagStatus.DAMAGED],
  [BagStatus.AVAILABLE]: [BagStatus.IN_USE, BagStatus.CONSUMED, BagStatus.EXPIRED, BagStatus.DAMAGED],
  [BagStatus.IN_USE]: [BagStatus.CONSUMED, BagStatus.EXPIRED, BagStatus.DAMAGED],
  [BagStatus.CONSUMED]: [],
  [BagStatus.EXPIRED]: [],
  [BagStatus.REJECTED]: [], // khóa vĩnh viễn (BR-QC-03)
  [BagStatus.DAMAGED]: [],
};

export const bagStateMachine = new StateMachine<BagStatus>('stock_bag', BAG_TRANSITIONS);

/** Bao có được phép xuất không (BR-FEFO-02) */
export const ISSUABLE_BAG_STATUSES: readonly BagStatus[] = [BagStatus.AVAILABLE, BagStatus.IN_USE];
