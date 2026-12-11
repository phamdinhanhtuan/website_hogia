/**
 * Khối lượng lưu bằng SỐ NGUYÊN GRAM (WBS 4.2 — cấm float/double).
 * Mọi hiển thị đi qua formatWeight để chống nhầm lẫn: 900 g thay vì 0,9 kg; 19 kg thay vì 19000 g.
 */
export type Grams = number;

const GRAMS_PER_KG = 1000;

function assertInteger(g: Grams): void {
  if (!Number.isInteger(g)) throw new Error(`Khối lượng phải là số nguyên gram, nhận: ${g}`);
}

/** 900 → "900 g" · 19000 → "19 kg" · 6250 → "6,25 kg" · 1234567 → "1.234,567 kg" */
export function formatWeight(g: Grams): string {
  assertInteger(g);
  const sign = g < 0 ? "−" : "";
  const abs = Math.abs(g);
  if (abs < GRAMS_PER_KG) return `${sign}${abs.toLocaleString("vi-VN")} g`;
  const kg = Math.trunc(abs / GRAMS_PER_KG);
  const rest = abs % GRAMS_PER_KG; // phần gram lẻ, vẫn là số nguyên
  const kgText = kg.toLocaleString("vi-VN");
  if (rest === 0) return `${sign}${kgText} kg`;
  const decimals = String(rest).padStart(3, "0").replace(/0+$/, "");
  return `${sign}${kgText},${decimals} kg`;
}

/** Tách số + đơn vị để hiển thị cỡ chữ lớn trên màn cân. */
export function splitWeight(g: Grams): { value: string; unit: "g" | "kg" } {
  const text = formatWeight(g);
  const unit = text.endsWith(" kg") ? "kg" : "g";
  return { value: text.replace(/ (kg|g)$/, ""), unit };
}

/**
 * Đọc chuỗi người dùng gõ (vd "6,25" kg hoặc "900" g) thành số nguyên gram,
 * xử lý bằng chuỗi để không đi qua phép nhân số thực.
 */
export function parseToGrams(input: string, unit: "kg" | "g"): Grams | null {
  const s = input.trim().replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const [intPart, fracPart = ""] = s.split(".");
  if (unit === "g") {
    if (fracPart && /[1-9]/.test(fracPart)) return null; // gram không có phần lẻ
    return Number(intPart);
  }
  if (fracPart.length > 3) return null; // tối đa 3 chữ số thập phân = 1 g
  return Number(intPart) * GRAMS_PER_KG + Number(fracPart.padEnd(3, "0"));
}
