import { BagStatus } from '../../../common/enums';
import { assertOverrideReason } from './override-reason.rule';
import { bagStateMachine } from './bag-state.rule';

describe('bag state machine', () => {
  it('luồng hợp lệ: CREATED → LABELED → CROSS_CHECKED → QUARANTINE → AVAILABLE → IN_USE → CONSUMED', () => {
    const path = [
      BagStatus.CREATED, BagStatus.LABELED, BagStatus.CROSS_CHECKED,
      BagStatus.QUARANTINE, BagStatus.AVAILABLE, BagStatus.IN_USE, BagStatus.CONSUMED,
    ];
    for (let i = 0; i < path.length - 1; i++) {
      expect(bagStateMachine.can(path[i], path[i + 1])).toBe(true);
    }
  });

  it('REJECTED khóa vĩnh viễn (BR-QC-03)', () => {
    expect(bagStateMachine.allowedFrom(BagStatus.REJECTED)).toHaveLength(0);
    expect(() => bagStateMachine.assert(BagStatus.REJECTED, BagStatus.AVAILABLE)).toThrow();
  });

  it('không thể xuất khi còn biệt trữ (QUARANTINE → IN_USE sai)', () => {
    expect(bagStateMachine.can(BagStatus.QUARANTINE, BagStatus.IN_USE)).toBe(false);
  });
});

describe('override reason (BR-FEFO-03)', () => {
  it('chấp nhận ≥ 20 ký tự', () => {
    expect(assertOverrideReason('  Bao 03 bị rách, phải lấy bao 05 thay thế  ')).toContain('Bao 03');
  });
  it('từ chối < 20 ký tự (sau trim)', () => {
    expect(() => assertOverrideReason('ngắn quá')).toThrow();
    expect(() => assertOverrideReason('   ' + 'a'.repeat(19) + '   ')).toThrow();
  });
});
