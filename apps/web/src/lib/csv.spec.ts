import { csvCell, toCsv } from './csv';

describe('csvCell — chống CSV/formula injection', () => {
  it.each(['=HYPERLINK("http://x","bấm")', '+1+2', '-3+4', '@SUM(A1)', '\tTAB', '\rCR'])(
    'vô hiệu hóa ô chữ bắt đầu bằng ký tự công thức: %j',
    (v) => {
      const out = csvCell(v);
      const unquoted = out.startsWith('"') ? out.slice(1, -1).replace(/""/g, '"') : out;
      expect(unquoted.startsWith("'")).toBe(true);
      expect(unquoted.slice(1)).toBe(v);
    },
  );

  it('giữ nguyên số (kể cả số âm) để Excel vẫn tính được', () => {
    expect(csvCell(-6000)).toBe('-6000');
    expect(csvCell(25010)).toBe('25010');
  });

  it('bọc nháy kép khi có dấu phẩy, chấm phẩy, nháy kép, xuống dòng, CR', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('a;b')).toBe('"a;b"');
    expect(csvCell('nói "đạt"')).toBe('"nói ""đạt"""');
    expect(csvCell('dòng 1\ndòng 2')).toBe('"dòng 1\ndòng 2"');
    expect(csvCell('x\ry')).toBe('"x\ry"');
  });

  it('chữ thường không đổi', () => {
    expect(csvCell('LOT2026-0123')).toBe('LOT2026-0123');
    expect(csvCell('Tinh bột sắn')).toBe('Tinh bột sắn');
  });
});

describe('toCsv', () => {
  it('nối dòng bằng CRLF, ô bằng dấu phẩy, áp dụng thoát ký tự cho cả tiêu đề', () => {
    expect(toCsv(['Mã', 'Ghi chú'], [['LOT1', '=1+1'], ['LOT2', 12]])).toBe("Mã,Ghi chú\r\nLOT1,'=1+1\r\nLOT2,12");
  });
});
