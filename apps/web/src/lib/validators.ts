export function validateManufactureAndExpiry(manufacturedAt: string, expiresAt: string, now = new Date()): string[] {
  const errors: string[] = [];
  const mfg = new Date(manufacturedAt), exp = new Date(expiresAt);
  if (Number.isNaN(+mfg) || mfg > now) errors.push('Ngày sản xuất phải hợp lệ và không sau hôm nay.');
  if (Number.isNaN(+exp) || !Number.isNaN(+mfg) && exp <= mfg) errors.push('Hạn sử dụng phải sau ngày sản xuất.');
  return errors;
}
export function validateReason(reason: string): string | null {
  return reason.trim().length >= 20 ? null : 'Lý do phải có ít nhất 20 ký tự.';
}
export function toGrams(value: number, unit: 'kg' | 'g'): number {
  if (!Number.isFinite(value) || value < 0) throw new Error('Khối lượng không hợp lệ');
  return Math.round(unit === 'kg' ? value * 1000 : value);
}
