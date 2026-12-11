import { assertValidMfgExp, findLowConfidenceFields, validateMfgExp } from './receipt-validation.rule';

const TODAY = '2026-12-10';

describe('receipt validation (BR-RCV-03/05)', () => {
  it('hợp lệ', () => {
    expect(validateMfgExp('2026-06-01', '2028-06-01', TODAY)).toEqual([]);
  });

  it('NSX = hôm nay vẫn hợp lệ', () => {
    expect(validateMfgExp(TODAY, '2028-01-01', TODAY)).toEqual([]);
  });

  it('chặn NSX > hôm nay', () => {
    expect(validateMfgExp('2026-12-11', '2028-01-01', TODAY)).toHaveLength(1);
  });

  it('chặn HSD <= NSX (kể cả bằng nhau)', () => {
    expect(validateMfgExp('2026-01-01', '2026-01-01', TODAY)).toHaveLength(1);
    expect(validateMfgExp('2026-01-02', '2026-01-01', TODAY)).toHaveLength(1);
  });

  it('gộp nhiều lỗi', () => {
    expect(validateMfgExp('2027-01-01', '2026-01-01', TODAY)).toHaveLength(2);
  });

  it('sai định dạng ngày', () => {
    expect(validateMfgExp('01/06/2026', '2028-06-01', TODAY)).toHaveLength(1);
  });

  it('assertValidMfgExp ném INVALID_DATE_RANGE', () => {
    expect(() => assertValidMfgExp('2027-01-01', '2026-01-01', TODAY)).toThrow(/NSX/);
  });

  it('OCR confidence < 0.85 bị đánh dấu', () => {
    expect(
      findLowConfidenceFields({ lotCode: 0.99, expDate: 0.84, mfgDate: 0.85, bagCount: 0.5 }),
    ).toEqual(['expDate', 'bagCount']);
  });
});
