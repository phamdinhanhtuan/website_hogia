import { allocateWeight } from './split-bag.rule';

describe('split-bag allocation (BR-SPL-01)', () => {
  it('bao đủ → lấy 1 bao, chưa CONSUMED', () => {
    expect(allocateWeight(19000, [{ id: 'b1', remainingWeightG: 25000 }])).toEqual([
      { bagId: 'b1', takeG: 19000, consumed: false },
    ]);
  });

  it('ví dụ WBS: cần 19 kg, bao 01 còn 6 kg → lấy hết 6 kg + 13 kg từ bao 02', () => {
    const res = allocateWeight(19000, [
      { id: 'b1', remainingWeightG: 6000 },
      { id: 'b2', remainingWeightG: 25000 },
    ]);
    expect(res).toEqual([
      { bagId: 'b1', takeG: 6000, consumed: true },
      { bagId: 'b2', takeG: 13000, consumed: false },
    ]);
    expect(res.reduce((s, a) => s + a.takeG, 0)).toBe(19000);
  });

  it('lấy đúng bằng số còn lại → CONSUMED', () => {
    expect(allocateWeight(6000, [{ id: 'b1', remainingWeightG: 6000 }])[0].consumed).toBe(true);
  });

  it('trải qua 3 bao', () => {
    const res = allocateWeight(10000, [
      { id: 'a', remainingWeightG: 2000 },
      { id: 'b', remainingWeightG: 3000 },
      { id: 'c', remainingWeightG: 9000 },
    ]);
    expect(res.map((r) => r.takeG)).toEqual([2000, 3000, 5000]);
  });

  it('bỏ qua bao rỗng', () => {
    const res = allocateWeight(500, [
      { id: 'a', remainingWeightG: 0 },
      { id: 'b', remainingWeightG: 800 },
    ]);
    expect(res).toEqual([{ bagId: 'b', takeG: 500, consumed: false }]);
  });

  it('không đủ tổng tồn → INSUFFICIENT_BAG_WEIGHT', () => {
    expect(() => allocateWeight(10000, [{ id: 'a', remainingWeightG: 4000 }])).toThrow(/không đủ/);
  });

  it('yêu cầu 0 → không phân bổ', () => {
    expect(allocateWeight(0, [{ id: 'a', remainingWeightG: 1 }])).toEqual([]);
  });

  it('từ chối khối lượng không nguyên', () => {
    expect(() => allocateWeight(1.5, [])).toThrow(RangeError);
  });
});
