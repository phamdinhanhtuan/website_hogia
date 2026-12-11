/**
 * Mã QR bao lẻ — BR-QR-02: [LOT]-[SEQ]/[TOTAL]-[SHORT_HASH]
 * Cùng thuật toán với apps/api/src/common/utils/qr.util.ts (HMAC-SHA256, 6 ký tự HEX HOA),
 * dùng Web Crypto thay node:crypto. Trong sản phẩm thật Backend sinh mã (POST /lots/:id/split);
 * hàm này chỉ phục vụ dữ liệu demo.
 */
const QR_REGEX = /^(.+)-(\d{2,})\/(\d{2,})-([A-F0-9]{6})$/;

/** Secret CHỈ cho dữ liệu demo — không phải QR_HASH_SECRET của Backend. */
export const DEMO_QR_SECRET = 'hogia-demo-qr-secret';

export interface ParsedBagQr {
  lotCode: string;
  seq: number;
  total: number;
  hash: string;
}

export function parseBagQr(raw: string): ParsedBagQr | null {
  const m = QR_REGEX.exec(raw.trim().toUpperCase());
  if (!m) return null;
  return { lotCode: m[1], seq: Number(m[2]), total: Number(m[3]), hash: m[4] };
}

export function formatBagQr(lotCode: string, seq: number, total: number, hash: string): string {
  const width = Math.max(2, String(total).length);
  return `${lotCode}-${String(seq).padStart(width, '0')}/${String(total).padStart(width, '0')}-${hash}`;
}

/** Nhãn ngắn của bao: "05/20" */
export function bagSeqLabel(seq: number, total: number): string {
  const width = Math.max(2, String(total).length);
  return `${String(seq).padStart(width, '0')}/${String(total).padStart(width, '0')}`;
}

export async function demoShortHash(lotCode: string, seq: number, total: number): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(DEMO_QR_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`${lotCode}|${seq}|${total}`)));
  return Array.from(sig.slice(0, 3), (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}
