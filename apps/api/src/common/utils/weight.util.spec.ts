import {
  assertWeightGram,
  formatWeight,
  isWithinTolerance,
  kgToGram,
  parseWeight,
} from './weight.util';

describe('weight.util (BR-WGT-01/02)', () => {
  describe('formatWeight', () => {
    it.each([
      [0, '0 g'],
      [900, '900 g'],
      [999, '999 g'],
      [1000, '1 kg'],
      [1500, '1,5 kg'],
      [1250, '1,25 kg'],
      [19000, '19 kg'],
      [18900, '18,9 kg'],
    ])('%i g → %s', (g, expected) => {
      expect(formatWeight(g)).toBe(expected);
    });

    it('từ chối số lẻ / âm', () => {
      expect(() => formatWeight(0.5)).toThrow(RangeError);
      expect(() => formatWeight(-1)).toThrow(RangeError);
    });
  });

  describe('parseWeight', () => {
    it.each([
      ['900', 900],
      ['900g', 900],
      ['900 g', 900],
      ['19kg', 19000],
      ['0.9 kg', 900],
      ['0,9kg', 900],
      ['1,25 kg', 1250],
      ['6 KG', 6000],
    ])('"%s" → %i g', (input, expected) => {
      expect(parseWeight(input)).toBe(expected);
    });

    it('không bị sai số dấu phẩy động', () => {
      expect(kgToGram('0.1')).toBe(100);
      expect(kgToGram('0.7')).toBe(700);
      expect(kgToGram('19.999')).toBe(19999);
    });

    it('từ chối đầu vào sai', () => {
      expect(() => parseWeight('abc')).toThrow(RangeError);
      expect(() => parseWeight('-5')).toThrow(RangeError);
      expect(() => parseWeight('1.5 g')).toThrow(RangeError);
      expect(() => parseWeight('1,2345 kg')).toThrow(RangeError);
    });
  });

  it('assertWeightGram', () => {
    expect(() => assertWeightGram(10)).not.toThrow();
    expect(() => assertWeightGram(1.2)).toThrow();
  });

  it('isWithinTolerance (biên inclusive)', () => {
    expect(isWithinTolerance(18500, 18500, 19500)).toBe(true);
    expect(isWithinTolerance(19500, 18500, 19500)).toBe(true);
    expect(isWithinTolerance(19501, 18500, 19500)).toBe(false);
    expect(isWithinTolerance(18499, 18500, 19500)).toBe(false);
  });
});
