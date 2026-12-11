import { BagStatus } from '../../../common/enums';
import { FefoCandidate, sortFefo, suggestNextBag, validatePick } from './fefo.rule';

const TODAY = '2026-12-10';

function bag(p: Partial<FefoCandidate> & { id: string }): FefoCandidate {
  return {
    seqNo: 1,
    expDate: '2027-12-31',
    remainingWeightG: 25000,
    isOpened: false,
    status: BagStatus.AVAILABLE,
    ...p,
  };
}

describe('FEFO rule (BR-FEFO-01/02)', () => {
  it('tầng 1: bao dùng dở được ưu tiên dù HSD xa hơn', () => {
    const bags = [
      bag({ id: 'a', expDate: '2027-01-01', seqNo: 1 }),
      bag({ id: 'b', expDate: '2027-06-01', seqNo: 2, isOpened: true, status: BagStatus.IN_USE }),
    ];
    expect(suggestNextBag(bags, TODAY)?.id).toBe('b');
  });

  it('tầng 2: HSD gần nhất trước', () => {
    const bags = [
      bag({ id: 'late', expDate: '2027-09-01', seqNo: 1 }),
      bag({ id: 'soon', expDate: '2027-03-01', seqNo: 9 }),
    ];
    expect(suggestNextBag(bags, TODAY)?.id).toBe('soon');
  });

  it('tầng 3: cùng HSD → số bao nhỏ nhất', () => {
    const bags = [
      bag({ id: 'b3', seqNo: 3 }),
      bag({ id: 'b1', seqNo: 1 }),
      bag({ id: 'b2', seqNo: 2 }),
    ];
    expect(sortFefo(bags, TODAY).map((b) => b.id)).toEqual(['b1', 'b2', 'b3']);
  });

  it('bỏ qua bao chờ QC / hỏng / hết hạn / đã hết hàng / không đạt', () => {
    const bags = [
      bag({ id: 'q', status: BagStatus.QUARANTINE }),
      bag({ id: 'd', status: BagStatus.DAMAGED }),
      bag({ id: 'rej', status: BagStatus.REJECTED }),
      bag({ id: 'exp', expDate: '2026-12-09' }),
      bag({ id: 'empty', remainingWeightG: 0 }),
      bag({ id: 'ok', seqNo: 5 }),
    ];
    expect(sortFefo(bags, TODAY).map((b) => b.id)).toEqual(['ok']);
  });

  it('bao hết hạn đúng ngày hôm nay vẫn còn dùng được (exp >= today)', () => {
    expect(suggestNextBag([bag({ id: 'x', expDate: TODAY })], TODAY)?.id).toBe('x');
  });

  describe('validatePick', () => {
    const bags = [
      bag({ id: 'open', isOpened: true, status: BagStatus.IN_USE, expDate: '2027-08-01' }),
      bag({ id: 'soon', expDate: '2027-02-01', seqNo: 2 }),
      bag({ id: 'same1', expDate: '2027-02-01', seqNo: 1 }),
    ];

    it('đúng bao gợi ý → ok', () => {
      expect(validatePick(bags, 'open', TODAY)).toMatchObject({ ok: true });
    });

    it('bỏ bao dùng dở → OPEN_BAG_FIRST', () => {
      expect(validatePick(bags, 'soon', TODAY)).toMatchObject({
        ok: false,
        violation: 'OPEN_BAG_FIRST',
      });
    });

    it('sai HSD → FEFO_VIOLATION', () => {
      const b = [bag({ id: 'soon', expDate: '2027-02-01' }), bag({ id: 'later', expDate: '2027-09-01' })];
      expect(validatePick(b, 'later', TODAY)).toMatchObject({ ok: false, violation: 'FEFO_VIOLATION' });
    });

    it('cùng HSD nhưng sai thứ tự số bao → SEQUENCE_VIOLATION', () => {
      const b = [
        bag({ id: 'one', expDate: '2027-02-01', seqNo: 1 }),
        bag({ id: 'two', expDate: '2027-02-01', seqNo: 2 }),
      ];
      expect(validatePick(b, 'two', TODAY)).toMatchObject({
        ok: false,
        violation: 'SEQUENCE_VIOLATION',
      });
    });

    it('bao không xuất được → NOT_ISSUABLE', () => {
      const b = [bag({ id: 'q', status: BagStatus.QUARANTINE }), bag({ id: 'ok' })];
      expect(validatePick(b, 'q', TODAY)).toMatchObject({ ok: false, violation: 'NOT_ISSUABLE' });
    });
  });
});
