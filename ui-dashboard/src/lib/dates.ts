/** Ngày "hôm nay" cố định cho bản demo để số liệu cảnh báo luôn ổn định giữa các lần xem. */
export const DEMO_TODAY = "2026-12-11";

const DAY_MS = 86_400_000;

function toUtc(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((toUtc(toIso) - toUtc(fromIso)) / DAY_MS);
}

export function daysUntil(iso: string, today: string = DEMO_TODAY): number {
  return daysBetween(today, iso);
}

/** "2027-03-05" → "05/03/2027" */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

/** "2026-12-11T08:42" → "11/12/2026 08:42" */
export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} ${iso.slice(11, 16)}`;
}
