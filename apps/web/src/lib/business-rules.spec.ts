import { isOverrideReasonValid, isWithinRange, validateBom, bomHasErrors, type BomDraftRow } from './business-rules';

const row = (materialName: string, standardG: number | null, minG: number | null, maxG: number | null): BomDraftRow => ({ materialName, standardG, minG, maxG });
const FULL: BomDraftRow[] = [
  row('Paracetamol (Acetaminophen) BP', 25_000, 24_875, 25_125),
  row('Tinh bột sắn', 19_000, 18_500, 19_500),
  row('Magnesi stearat', 900, 891, 909),
  row('Natri croscarmellose', 1_200, 1_188, 1_212),
];

describe('BOM (BR-PRD-01/02, BR-WGT-01)', () => {
  it('BOM đủ 4 nguyên liệu hợp lệ → phát hành được', () => {
    expect(bomHasErrors(validateBom('Paracetamol 500 mg', FULL, true))).toBe(false);
  });

  it('phát hành cần đúng 4 nguyên liệu', () => {
    expect(validateBom('Paracetamol 500 mg', FULL.slice(0, 3), true).form).toBe('BOM phải có đúng 4 nguyên liệu');
  });

  it('lưu nháp cho phép dòng trống, phát hành thì không', () => {
    const rows = [...FULL.slice(0, 3), row('', null, null, null)];
    expect(bomHasErrors(validateBom('P', rows, false))).toBe(false);
    expect(validateBom('P', rows, true).rows[3]).toBe('Chọn nguyên liệu');
  });

  it('bắt buộc tên sản phẩm', () => {
    expect(validateBom('   ', FULL, true).product).toBe('Nhập tên sản phẩm');
  });

  it('không trùng nguyên liệu', () => {
    const rows = [FULL[0], FULL[1], FULL[2], row('Tinh bột sắn', 1_000, 900, 1_100)];
    const v = validateBom('P', rows, true);
    expect(v.rows[1]).toBe('Nguyên liệu bị trùng');
    expect(v.rows[3]).toBe('Nguyên liệu bị trùng');
  });

  it('khối lượng phải là số nguyên gram > 0 (cấm số lẻ)', () => {
    const rows = [row('Lactose monohydrat', 19_000.5, 18_500, 19_500), ...FULL.slice(1)];
    expect(validateBom('P', rows, true).rows[0]).toBe('Khối lượng phải là số nguyên gram > 0');
  });

  it('cần min ≤ định mức ≤ max', () => {
    const rows = [row('Lactose monohydrat', 1_000, 1_001, 1_100), ...FULL.slice(1)];
    expect(validateBom('P', rows, true).rows[0]).toBe('Cần min ≤ định mức ≤ max');
  });
});

describe('Dung sai cân (BR-PRD-02)', () => {
  it('nằm trong [min, max] kể cả biên', () => {
    expect(isWithinRange(18_500, 18_500, 19_500)).toBe(true);
    expect(isWithinRange(19_500, 18_500, 19_500)).toBe(true);
    expect(isWithinRange(19_501, 18_500, 19_500)).toBe(false);
  });
  it('không nhận số lẻ gram', () => {
    expect(isWithinRange(19_000.5, 18_500, 19_500)).toBe(false);
  });
});

describe('Lý do ngoại lệ FEFO (BR-FEFO-03)', () => {
  it('≥ 20 ký tự sau khi bỏ khoảng trắng đầu/cuối', () => {
    expect(isOverrideReasonValid('Bao kẹt dưới chồng hàng')).toBe(true);
    expect(isOverrideReasonValid(`   ${'x'.repeat(19)}   `)).toBe(false);
  });
});
