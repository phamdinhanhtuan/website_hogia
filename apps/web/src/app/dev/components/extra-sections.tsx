'use client';

import { useMemo, useState } from 'react';
import { Eye, ScanLine } from 'lucide-react';
import { DataTable, type Column } from '@/components/data/data-table';
import { FilterBar } from '@/components/data/filter-bar';
import { Progress } from '@/components/feedback/progress';
import { DateField } from '@/components/forms/date-field';
import { FormSection } from '@/components/forms/form-section';
import { SearchField } from '@/components/forms/search-field';
import { SegmentedControl } from '@/components/forms/segmented-control';
import { SelectField } from '@/components/forms/select-field';
import { WeightInput, toGram, type WeightUnit } from '@/components/forms/weight-input';
import { Breadcrumb } from '@/components/layout/breadcrumb';
import { Drawer } from '@/components/layout/drawer';
import { PageHeader } from '@/components/layout/page-header';
import { ManualCodeDialog } from '@/components/scan/manual-code-dialog';
import { Button } from '@/components/shared/button';
import { QrCode } from '@/components/shared/qr-code';
import { LotStatusBadge } from '@/components/shared/status-badge';
import { formatDate } from '@/lib/format';
import { notify } from '@/lib/toast';
import { formatWeight } from '@/lib/weight';
import { useDemoDb } from '@/mocks/demo-db';
import type { Lot } from '@/types/wms';
import { SAMPLE_QR, Section } from './section';

const DIRECTIONS = [
  { value: 'backward', label: 'Ngược (từ thành phẩm)' },
  { value: 'forward', label: 'Xuôi (từ nguyên liệu)' },
] as const;

/** Các thành phần bổ sung cho PC & quét QR — dùng dữ liệu demo cục bộ. */
export function ExtraSections() {
  const db = useDemoDb();
  const [q, setQ] = useState('');
  const [mat, setMat] = useState('all');
  const [from, setFrom] = useState('');
  const [applied, setApplied] = useState({ q: '', mat: 'all', from: '' });
  const [drawer, setDrawer] = useState<Lot | null>(null);
  const [dir, setDir] = useState<(typeof DIRECTIONS)[number]['value']>('backward');
  const [w, setW] = useState('19000');
  const [unit, setUnit] = useState<WeightUnit>('g');
  const [manual, setManual] = useState(false);

  const materials = [...new Set(db.lots.map((l) => l.materialName))];
  const rows = useMemo(
    () => db.lots.filter((l) => (!applied.q || l.lotCode.includes(applied.q.toUpperCase())) && (applied.mat === 'all' || l.materialName === applied.mat) && (!applied.from || l.expDate >= applied.from)),
    [db.lots, applied],
  );
  const columns: Column<Lot>[] = [
    { key: 'lot', header: 'Mã lô', cell: (l) => <span className="font-mono font-semibold whitespace-nowrap">{l.lotCode}</span>, sortValue: (l) => l.lotCode },
    { key: 'm', header: 'Nguyên liệu', cell: (l) => l.materialName, sortValue: (l) => l.materialName },
    { key: 'q', header: 'Khối lượng', align: 'right', cell: (l) => formatWeight(l.bagCount * l.bagWeightG), sortValue: (l) => l.bagCount * l.bagWeightG },
    { key: 'e', header: 'HSD', cell: (l) => <span className="tabular">{formatDate(l.expDate)}</span>, sortValue: (l) => l.expDate },
    { key: 's', header: 'Trạng thái', cell: (l) => <LotStatusBadge status={l.status} /> },
    {
      key: 'act',
      header: <span className="sr-only">Thao tác</span>,
      headerClassName: 'w-1',
      cell: (l) => (
        <div className="flex items-center justify-end">
          <Button size="sm" variant="secondary" icon={Eye} onClick={() => setDrawer(l)}>
            Xem<span className="sr-only"> lô {l.lotCode}</span>
          </Button>
        </div>
      ),
    },
  ];

  const grams = toGram(w, unit);
  return (
    <>
      <Section id="s-pc-header" title="Breadcrumb · Page header" note="06-screens-pc: breadcrumb trên topbar; nút trang ở góc phải, Primary đặt cuối.">
        <Breadcrumb items={[{ label: 'HOGIA WMS', href: '/pc' }, { label: 'Tồn kho & cảnh báo', href: '/pc/ton-kho' }, { label: 'LOT2026-0123' }]} />
        <div className="mt-4 rounded-md border border-dashed border-border-strong p-4">
          <PageHeader title="Tiêu đề trang" description="Mô tả ngắn · mã rule" actions={<><Button variant="secondary">Xuất CSV</Button><Button variant="primary">Tạo mới</Button></>} />
        </div>
      </Section>

      <Section id="s-table" title="Bảng dữ liệu · Bộ lọc · Phân trang · Drawer" note="Hàng 40px, header surface-muted, hover primary-50, số căn phải; phân trang 20/50/100; nút thao tác ở cột cuối.">
        <FilterBar
          dirty={JSON.stringify(applied) !== JSON.stringify({ q: '', mat: 'all', from: '' }) || !!q || mat !== 'all' || !!from}
          onApply={() => setApplied({ q, mat, from })}
          onClear={() => {
            setQ('');
            setMat('all');
            setFrom('');
            setApplied({ q: '', mat: 'all', from: '' });
          }}
        >
          <SearchField label="Mã lô" value={q} onValueChange={setQ} placeholder="LOT2026-…" inputClassName="font-mono" className="w-56" />
          <SelectField label="Nguyên liệu" value={mat} onValueChange={setMat} options={[{ value: 'all', label: 'Tất cả' }, ...materials.map((m) => ({ value: m, label: m }))]} className="w-64" />
          <DateField label="HSD từ" value={from} onChange={(e) => setFrom(e.target.value)} />
        </FilterBar>
        <DataTable caption="Ví dụ bảng lô (dữ liệu demo)" columns={columns} rows={rows} rowKey={(l) => l.lotCode} initialPageSize={20} />
        <Drawer open={!!drawer} onOpenChange={(o) => !o && setDrawer(null)} title={drawer ? `Lô ${drawer.lotCode}` : ''} description={drawer?.materialName} footer={<Button variant="ghost" onClick={() => setDrawer(null)}>Đóng</Button>}>
          {drawer && (
            <dl className="grid grid-cols-[140px_1fr] gap-y-2 text-body">
              <dt className="text-text-muted">Nhà cung cấp</dt>
              <dd>{drawer.supplier}</dd>
              <dt className="text-text-muted">Quy cách</dt>
              <dd>{drawer.bagCount} bao × {formatWeight(drawer.bagWeightG)}</dd>
              <dt className="text-text-muted">NSX / HSD</dt>
              <dd>{formatDate(drawer.mfgDate)} / {formatDate(drawer.expDate)}</dd>
            </dl>
          )}
        </Drawer>
      </Section>

      <Section id="s-controls" title="Chọn 1 lựa chọn · Toast · Progress" note="Nhóm chọn dạng nút liền: 1 điểm Tab, phím mũi tên đổi lựa chọn (radiogroup). Lý do khóa nút luôn hiện chữ — không dựa vào hover.">
        <div className="grid grid-cols-1 gap-6 min-[900px]:grid-cols-2">
          <div className="flex flex-col gap-4">
            <SegmentedControl label="Chiều truy xuất" value={dir} onValueChange={setDir} options={DIRECTIONS} />
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => notify.success('Đã lưu', 'Toast thành công tự ẩn sau 3 giây')}>Toast thành công</Button>
              <Button variant="secondary" onClick={() => notify.info('Thông tin', 'Tự ẩn sau 5 giây')}>Toast thông tin</Button>
              <Button variant="secondary" onClick={() => notify.warning('Xin duyệt ngoại lệ', 'Cảnh báo giữ đến khi đóng')}>Toast cảnh báo</Button>
              <Button variant="secondary" onClick={() => notify.error('Không lưu được', 'Lỗi giữ đến khi đóng')}>Toast lỗi</Button>
            </div>
            <Progress value={12} max={20} label="Đã quét 12/20 bao" />
            <Progress value={20} max={20} label="Hoàn tất 20/20" tone="success" />
          </div>
        </div>
      </Section>

      <Section id="s-form-section" title="FormSection · WeightInput" note="Form dài trên PC chia nhóm; ô cân nhập g hoặc kg, lưu số nguyên gram (BR-WGT-01).">
        <FormSection title="Cân pha chế" description="Ví dụ khoảng dung sai 18 800 – 19 200 g">
          <WeightInput label="Khối lượng thực cân" value={w} unit={unit} onChange={setW} onUnitChange={setUnit} range={{ minG: 18800, maxG: 19200 }} />
          <p className="text-caption text-text-muted">Giá trị lưu: {grams === null ? '—' : `${grams} g (số nguyên)`}</p>
        </FormSection>
      </Section>

      <Section id="s-qr-render" title="Tem QR · Nhập tay mã" note="Tem 70×50 mm in từ trình duyệt (T3). Camera bị chặn → luôn có đường nhập tay.">
        <div className="flex flex-wrap items-center gap-6">
          <figure className="flex flex-col items-center gap-2 rounded-md border border-border p-3">
            <QrCode value={SAMPLE_QR[0]} size={120} />
            <figcaption className="font-mono text-caption">{SAMPLE_QR[0]}</figcaption>
          </figure>
          <Button variant="secondary" icon={ScanLine} onClick={() => setManual(true)}>
            Mở dialog nhập tay mã QR
          </Button>
        </div>
        <ManualCodeDialog open={manual} onClose={() => setManual(false)} onSubmit={(c) => { setManual(false); notify.info('Đã nhận mã', c); }} example={SAMPLE_QR[1]} />
      </Section>
    </>
  );
}
