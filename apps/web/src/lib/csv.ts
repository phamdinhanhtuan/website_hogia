/**
 * Xuất CSV phía trình duyệt (UTF-8 có BOM để Excel đọc đúng tiếng Việt). Không gửi dữ liệu ra ngoài.
 *
 * Chống CSV/formula injection (OWASP): ô chữ bắt đầu bằng = + - @ Tab CR bị Excel/LibreOffice hiểu là công thức —
 * VD lý do ngoại lệ do người dùng gõ, mã lô đọc từ QR nhà cung cấp. Thêm dấu nháy đơn phía trước để hiển thị
 * nguyên văn. Ô số (number) giữ nguyên để Excel vẫn tính toán được.
 */
const FORMULA_START = /^[=+\-@\t\r]/;
const NEEDS_QUOTE = /[",;\r\n]/;

export function csvCell(value: string | number): string {
  let s = String(value);
  if (typeof value === 'string' && FORMULA_START.test(s)) s = `'${s}`;
  return NEEDS_QUOTE.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(header: string[], rows: (string | number)[][]): string {
  return [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export function downloadCsv(filename: string, header: string[], rows: (string | number)[][]) {
  const blob = new Blob(['\uFEFF' + toCsv(header, rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
