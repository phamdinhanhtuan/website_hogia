import { BAG_STATUS, LOTS, bagsOf, type Bag } from "./mock-data";

export type FefoTier = 1 | 2 | 3;
export type FefoCandidate = Bag & { exp: string; tier: FefoTier };
export type FefoSkipped = Bag & { exp: string; reason: string };

/**
 * Gợi ý thứ tự lấy bao khi xuất kho / cân sản xuất cho 1 nguyên liệu.
 * BR-FEFO-01: (1) bao dùng dở → (2) FEFO: HSD gần nhất → (3) tuần tự số bao nhỏ nhất.
 * BR-FEFO-02: tự bỏ qua bao hỏng / chờ QC / bị khóa (hết hạn, QC không đạt).
 * Dùng chung cho màn Xuất kho FEFO (3.5) và Cân bóc tách lẻ (4.3).
 */
export function suggestFefo(material: string): { candidates: FefoCandidate[]; skipped: FefoSkipped[] } {
  const candidates: FefoCandidate[] = [];
  const skipped: FefoSkipped[] = [];
  for (const lot of LOTS.filter((l) => l.material === material)) {
    for (const b of bagsOf(lot)) {
      if (b.status === "CONSUMED") continue;
      if (b.status === "HONG" || b.status === "CHO_QC" || b.status === "KHOA") skipped.push({ ...b, exp: lot.exp, reason: BAG_STATUS[b.status] });
      else candidates.push({ ...b, exp: lot.exp, tier: b.status === "DUNG_DO" ? 1 : 2 });
    }
  }
  const partialFirst = (b: FefoCandidate) => (b.status === "DUNG_DO" ? 0 : 1);
  candidates.sort((a, b) => partialFirst(a) - partialFirst(b) || a.exp.localeCompare(b.exp) || a.seq - b.seq);
  // Bao đứng sau một bao cùng HSD được xếp nhờ tầng 3 (STT nhỏ nhất)
  candidates.forEach((c, i) => {
    if (c.tier !== 1) c.tier = i > 0 && candidates[i - 1].exp === c.exp && candidates[i - 1].tier !== 1 ? 3 : 2;
  });
  return { candidates, skipped };
}
