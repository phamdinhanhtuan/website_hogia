import { LotStatus, type MaterialLot } from '@/types/inventory';
import { classify, summarize } from './inventory-model';

const TODAY = '2026-12-10';
const lot = (p: Partial<MaterialLot>): MaterialLot => ({
  lotCode: 'LOT-X',
  materialName: 'NL',
  supplier: 'NCC',
  packagingSpec: '25 kg/bao',
  bagCount: 1,
  remainingG: 25_000,
  mfgDate: '2026-01-01',
  expDate: '2028-01-01',
  status: LotStatus.AVAILABLE,
  ...p,
});

/** Thang 3 mức theo ĐỀ XUẤT DOCX §10 (Q-DSH-01 — PROPOSED). */
describe('Cảnh báo 3 mức (BR-DSH-01)', () => {
  it('Đỏ: đã hết hạn', () => {
    expect(classify(lot({ expDate: '2026-12-05' }), TODAY).level).toBe('red');
  });
  it('Đỏ: QC Không đạt', () => {
    expect(classify(lot({ status: LotStatus.REJECTED }), TODAY).level).toBe('red');
  });
  it('Cam: HSD < 30 ngày', () => {
    expect(classify(lot({ expDate: '2027-01-08' }), TODAY).level).toBe('orange');
  });
  it('Vàng: HSD < 90 ngày (BR-JOB-02)', () => {
    expect(classify(lot({ expDate: '2027-02-20' }), TODAY).level).toBe('yellow');
  });
  it('Vàng: chờ QC > 7 ngày (BR-JOB-03)', () => {
    expect(classify(lot({ status: LotStatus.QUARANTINE, quarantineSince: '2026-12-01' }), TODAY).level).toBe('yellow');
    expect(classify(lot({ status: LotStatus.QUARANTINE, quarantineSince: '2026-12-03' }), TODAY).level).toBeUndefined();
  });
  it('HSD đúng hôm nay chưa tính là hết hạn', () => {
    expect(classify(lot({ expDate: TODAY }), TODAY)).toMatchObject({ level: 'orange', daysLeft: 0 });
  });
});

describe('Tổng hợp tồn (BR-DSH-01, BR-WGT-01)', () => {
  it('cộng tồn bằng số nguyên gram và xếp Đỏ → Cam → Vàng', () => {
    const s = summarize(
      [
        lot({ lotCode: 'Y', expDate: '2027-02-20', remainingG: 600_000 }),
        lot({ lotCode: 'R', expDate: '2026-12-05', remainingG: 0, expired: true }),
        lot({ lotCode: 'O', expDate: '2027-01-08', remainingG: 1_250 }),
      ],
      TODAY,
    );
    expect(s.totalRemainingG).toBe(601_250);
    expect(s.attention.map((a) => a.lot.lotCode)).toEqual(['R', 'O', 'Y']);
    expect(s).toMatchObject({ expiredLots: 1, nearExpiryLots: 2 });
  });
});
