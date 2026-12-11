/**
 * Tiện ích khối lượng — MỌI khối lượng là SỐ NGUYÊN GRAM (BR-WGT-01, ADR-01).
 * Cấm FLOAT/DOUBLE. Chuyển đổi kg↔g CHỈ qua file này.
 */

export function assertWeightGram(value: number, field = 'weight'): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${field} phải là số nguyên gram >= 0, nhận được: ${value}`);
  }
}

/**
 * Parse chuỗi người dùng nhập → gram (số nguyên). Không dùng parseFloat để tránh sai số.
 * Chấp nhận: "900", "900g", "900 g", "19kg", "0.9 kg", "0,9kg", "1.250 kg"(=1,25kg).
 * Không có đơn vị → mặc định `defaultUnit` (g).
 */
export function parseWeight(input: string, defaultUnit: 'g' | 'kg' = 'g'): number {
  const m = /^\s*(\d+)(?:[.,](\d+))?\s*(kg|g)?\s*$/i.exec(input);
  if (!m) throw new RangeError(`Khối lượng không hợp lệ: "${input}"`);
  const [, intPart, fracPart = '', unitRaw] = m;
  const unit = (unitRaw ?? defaultUnit).toLowerCase();
  if (unit === 'g') {
    if (fracPart && /[1-9]/.test(fracPart)) {
      throw new RangeError(`Gram phải là số nguyên: "${input}"`);
    }
    return Number(intPart);
  }
  // kg: tối đa 3 chữ số thập phân (độ phân giải 1 g)
  if (fracPart.length > 3 && /[1-9]/.test(fracPart.slice(3))) {
    throw new RangeError(`Tối đa 3 chữ số thập phân cho kg: "${input}"`);
  }
  const frac = fracPart.slice(0, 3).padEnd(3, '0');
  return Number(intPart) * 1000 + Number(frac);
}

export function kgToGram(kg: string): number {
  return parseWeight(kg, 'kg');
}

/**
 * Hiển thị thông minh (BR-WGT-02): 900 → "900 g", 19000 → "19 kg", 1500 → "1,5 kg".
 * Chỉ dùng để HIỂN THỊ; không dùng kết quả để tính toán.
 */
export function formatWeight(gram: number): string {
  assertWeightGram(gram);
  if (gram < 1000) return `${gram} g`;
  const kg = Math.trunc(gram / 1000);
  const rem = (gram % 1000).toString().padStart(3, '0').replace(/0+$/, '');
  return rem ? `${kg},${rem} kg` : `${kg} kg`;
}

/** Kiểm tra khối lượng cân nằm trong dung sai [minG, maxG] (BR-PRD-02). */
export function isWithinTolerance(weighedG: number, minG: number, maxG: number): boolean {
  assertWeightGram(weighedG, 'weighedG');
  return weighedG >= minG && weighedG <= maxG;
}
