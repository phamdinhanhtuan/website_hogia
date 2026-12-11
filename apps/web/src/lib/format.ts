/** Định dạng hiển thị theo thói quen Việt Nam. Chỉ dùng để HIỂN THỊ. */

const DATE_FMT = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
});

const DATETIME_FMT = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Ho_Chi_Minh',
});

/** "2026-12-10" → "10/12/2026" */
export function formatDate(isoDate: string): string {
  return DATE_FMT.format(new Date(`${isoDate}T00:00:00+07:00`));
}

export function formatDateTime(iso: string): string {
  return DATETIME_FMT.format(new Date(iso));
}

const DAY_MS = 86_400_000;

/** Số ngày nguyên từ `fromIso` đến `toIso` (theo lịch, giờ VN). */
export function daysBetween(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso}T00:00:00+07:00`);
  const to = Date.parse(`${toIso}T00:00:00+07:00`);
  return Math.round((to - from) / DAY_MS);
}
