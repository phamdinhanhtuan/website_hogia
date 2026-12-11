import { createHmac } from 'node:crypto';

/**
 * Mã QR bao lẻ — BR-QR-02: [LOT]-[SEQ]/[TOTAL]-[SHORT_HASH]
 * Ví dụ: LOT2026001-01/20-A1B2C3
 * SHORT_HASH = 6 ký tự hex HOA đầu của HMAC-SHA256(lot|seq|total) để chống giả mạo/đoán mã.
 */
const QR_REGEX = /^(.+)-(\d{2,})\/(\d{2,})-([A-F0-9]{6})$/;

function pad(n: number, width: number): string {
  return n.toString().padStart(width, '0');
}

export function shortHash(lot: string, seq: number, total: number, secret: string): string {
  return createHmac('sha256', secret)
    .update(`${lot}|${seq}|${total}`)
    .digest('hex')
    .slice(0, 6)
    .toUpperCase();
}

export function buildBagQr(lot: string, seq: number, total: number, secret: string): string {
  if (!Number.isInteger(seq) || !Number.isInteger(total) || seq < 1 || seq > total) {
    throw new RangeError(`seq/total không hợp lệ: ${seq}/${total}`);
  }
  const width = Math.max(2, String(total).length);
  return `${lot}-${pad(seq, width)}/${pad(total, width)}-${shortHash(lot, seq, total, secret)}`;
}

export interface ParsedBagQr {
  lot: string;
  seq: number;
  total: number;
  hash: string;
}

/** Parse + kiểm tra hash. Trả null nếu sai định dạng hoặc sai hash. */
export function parseBagQr(qr: string, secret: string): ParsedBagQr | null {
  const m = QR_REGEX.exec(qr.trim());
  if (!m) return null;
  const lot = m[1];
  const seq = Number(m[2]);
  const total = Number(m[3]);
  const hash = m[4];
  if (seq < 1 || seq > total) return null;
  if (shortHash(lot, seq, total, secret) !== hash) return null;
  return { lot, seq, total, hash };
}
