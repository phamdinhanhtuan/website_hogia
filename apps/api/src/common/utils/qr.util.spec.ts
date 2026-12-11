import { buildBagQr, parseBagQr } from './qr.util';

const SECRET = 'test-secret';

describe('qr.util (BR-QR-02)', () => {
  it('sinh đúng định dạng [LOT]-[SEQ]/[TOTAL]-[HASH]', () => {
    const qr = buildBagQr('LOT2026001', 1, 20, SECRET);
    expect(qr).toMatch(/^LOT2026001-01\/20-[A-F0-9]{6}$/);
  });

  it('parse lại đúng và xác thực hash', () => {
    const qr = buildBagQr('LOT-A-001', 7, 120, SECRET);
    expect(parseBagQr(qr, SECRET)).toMatchObject({ lot: 'LOT-A-001', seq: 7, total: 120 });
  });

  it('mã lô chứa dấu gạch ngang vẫn parse đúng', () => {
    const qr = buildBagQr('NCC-2026-12-A', 3, 10, SECRET);
    expect(parseBagQr(qr, SECRET)?.lot).toBe('NCC-2026-12-A');
  });

  it('từ chối mã bị sửa / sai secret / sai định dạng', () => {
    const qr = buildBagQr('LOT1', 1, 10, SECRET);
    expect(parseBagQr(qr.replace('01/10', '02/10'), SECRET)).toBeNull();
    expect(parseBagQr(qr, 'other-secret')).toBeNull();
    expect(parseBagQr('khong-phai-qr', SECRET)).toBeNull();
  });

  it('từ chối seq vượt total', () => {
    expect(() => buildBagQr('LOT1', 11, 10, SECRET)).toThrow(RangeError);
    expect(() => buildBagQr('LOT1', 0, 10, SECRET)).toThrow(RangeError);
  });
});
