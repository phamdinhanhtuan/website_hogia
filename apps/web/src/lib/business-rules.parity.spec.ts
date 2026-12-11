/**
 * Hợp đồng Frontend ↔ Backend: quy tắc chép ở lib/business-rules.ts phải cho CÙNG kết quả với bản gốc
 * apps/api/src/modules/<module>/rules/*.rule.ts trên cùng bộ dữ liệu. Lệch thuật toán → test này đỏ.
 */
import { sortFefo as apiSortFefo, validatePick as apiValidatePick, type FefoCandidate as ApiCandidate } from '../../../api/src/modules/inventory/rules/fefo.rule';
import { allocateWeight as apiAllocate } from '../../../api/src/modules/production/rules/split-bag.rule';
import { validateMfgExp as apiValidateMfgExp } from '../../../api/src/modules/receiving/rules/receipt-validation.rule';
import { buildBagQr, parseBagQr as apiParseBagQr } from '../../../api/src/common/utils/qr.util';
import { BagStatus as ApiBagStatus } from '../../../api/src/common/enums';
import { SEED_BAGS } from '@/mocks/demo-seed';
import { DEMO_QR_SECRET, parseBagQr } from '@/lib/qr';
import { BagStatus } from '@/types/inventory';
import { allocateWeight, sortFefo, validateMfgExp, validatePick, type FefoCandidate } from './business-rules';

const TODAY = '2026-12-10';

/** Sinh dữ liệu giả ngẫu nhiên nhưng cố định (LCG) để test lặp lại được. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1_103_515_245 + 12_345) % 2 ** 31;
    return s / 2 ** 31;
  };
}

const STATUSES = Object.values(BagStatus);
const EXP_DATES = ['2026-12-09', '2026-12-10', '2027-02-01', '2027-02-01', '2027-08-01', '2028-01-15'];

function randomBags(r: () => number): FefoCandidate[] {
  const n = 1 + Math.floor(r() * 8);
  return Array.from({ length: n }, (_, i) => {
    const status = STATUSES[Math.floor(r() * STATUSES.length)];
    return {
      id: `b${i}`,
      seqNo: 1 + Math.floor(r() * 5),
      expDate: EXP_DATES[Math.floor(r() * EXP_DATES.length)],
      remainingWeightG: r() < 0.15 ? 0 : Math.floor(r() * 25_000),
      isOpened: status === BagStatus.IN_USE,
      status,
    };
  });
}

const toApi = (bags: FefoCandidate[]): ApiCandidate[] => bags.map((b) => ({ ...b, status: b.status as unknown as ApiBagStatus }));

describe('Parity FEFO (BR-FEFO-01/02)', () => {
  it('Trạng thái bao Frontend trùng khớp enum Backend', () => {
    expect([...STATUSES].sort()).toEqual([...Object.values(ApiBagStatus)].sort());
  });

  it('sortFefo và validatePick cho kết quả giống Backend trên 500 bộ dữ liệu ngẫu nhiên', () => {
    const r = rng(20261210);
    for (let k = 0; k < 500; k += 1) {
      const bags = randomBags(r);
      expect(sortFefo(bags, TODAY).map((b) => b.id)).toEqual(apiSortFefo(toApi(bags), TODAY).map((b) => b.id));
      for (const b of bags) {
        const web = validatePick(bags, b.id, TODAY);
        const api = apiValidatePick(toApi(bags), b.id, TODAY);
        expect(web.ok).toBe(api.ok);
        if (!web.ok && !api.ok) expect(web.violation).toBe(api.violation);
        expect(web.expected?.id ?? null).toBe(api.expected?.id ?? null);
      }
    }
  });
});

describe('Parity cân gộp Split-Bag (BR-SPL-01)', () => {
  it('cùng kế hoạch lấy bao; Backend báo thiếu tồn ⇔ Frontend trả null', () => {
    const r = rng(42);
    for (let k = 0; k < 300; k += 1) {
      const bags = Array.from({ length: 1 + Math.floor(r() * 4) }, (_, i) => ({ id: `b${i}`, remainingWeightG: Math.floor(r() * 30_000) }));
      const required = Math.floor(r() * 60_000);
      let api: ReturnType<typeof apiAllocate> | null;
      try {
        api = apiAllocate(required, bags);
      } catch {
        api = null;
      }
      expect(allocateWeight(required, bags)).toEqual(api);
    }
  });
});

describe('Parity NSX/HSD (BR-RCV-05)', () => {
  const cases: [string, string][] = [
    ['2026-09-15', '2029-09-14'],
    ['2026-12-10', '2026-12-11'],
    ['2026-12-11', '2029-01-01'],
    ['2026-05-01', '2026-05-01'],
    ['2026-05-01', '2026-04-30'],
    ['2027-01-01', '2026-01-01'],
  ];
  it.each(cases)('NSX %s, HSD %s: hợp lệ ở Frontend ⇔ hợp lệ ở Backend', (mfg, exp) => {
    const webOk = Object.keys(validateMfgExp(mfg, exp, TODAY)).length === 0;
    expect(webOk).toBe(apiValidateMfgExp(mfg, exp, TODAY).length === 0);
  });
});

describe('QR bao trong dữ liệu demo (BR-QR-02)', () => {
  it('mọi QR bao được sinh đúng thuật toán buildBagQr của Backend', () => {
    for (const bag of SEED_BAGS) {
      expect(bag.qr).toBe(buildBagQr(bag.lotCode, bag.seq, bag.total, DEMO_QR_SECRET));
    }
  });

  it('parseBagQr của Frontend đọc ra cùng lô / số bao như Backend', () => {
    for (const bag of SEED_BAGS.slice(0, 40)) {
      const api = apiParseBagQr(bag.qr, DEMO_QR_SECRET);
      expect(parseBagQr(bag.qr)).toMatchObject({ lotCode: api?.lot, seq: api?.seq, total: api?.total });
    }
  });
});
