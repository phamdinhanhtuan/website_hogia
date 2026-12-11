'use client';

import { useMemo, useState } from 'react';
import { FileSpreadsheet, FileText, PackageX } from 'lucide-react';
import { DataTable, type Column } from '@/components/data/data-table';
import { FilterBar } from '@/components/data/filter-bar';
import { EmptyState } from '@/components/feedback/state-panels';
import { DateField } from '@/components/forms/date-field';
import { SelectField } from '@/components/forms/select-field';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/shared/button';
import { BagStatusBadge, LotStatusBadge } from '@/components/shared/status-badge';
import { ALERT_LEVEL, AlertLevelLabel } from '@/components/tables/alert-level';
import { downloadCsv } from '@/lib/csv';
import { formatDate } from '@/lib/format';
import { LOT_STATUS_TEXT } from '@/lib/status-labels';
import { notify } from '@/lib/toast';
import { formatWeight } from '@/lib/weight';
import { DEMO_TODAY, useDemoDb } from '@/mocks/demo-db';
import { BagStatus, type AlertLevel } from '@/types/inventory';
import { inventoryRows, type InventoryRow } from './inventory-model';

const STATUS_LABEL = LOT_STATUS_TEXT;
/** Lô có bao hết hạn hiển thị "Hết hạn" thay cho trạng thái lô → bộ lọc trạng thái dùng đúng giá trị đang hiển thị. */
const EXPIRED = 'expired';
const shownStatus = (r: InventoryRow) => (r.expired ? EXPIRED : r.status);
const EXCEL_REASON = 'Xuất .xlsx cần thư viện Excel — chưa cài, chờ duyệt (OPEN_QUESTIONS Q-UI-11). Dùng Xuất CSV.';

interface Filters {
  material: string;
  status: string;
  level: string;
  expFrom: string;
  expTo: string;
}
const EMPTY: Filters = { material: 'all', status: 'all', level: 'all', expFrom: '', expTo: '' };

function apply(rows: InventoryRow[], f: Filters) {
  return rows.filter(
    (r) =>
      (f.material === 'all' || r.materialName === f.material) &&
      (f.status === 'all' || shownStatus(r) === f.status) &&
      (f.level === 'all' || (f.level === 'none' ? !r.level : r.level === f.level)) &&
      (!f.expFrom || r.expDate >= f.expFrom) &&
      (!f.expTo || r.expDate <= f.expTo),
  );
}

/** P1 — Tồn vật lý & cảnh báo (WBS 5.1, BR-DSH-01). */
export function P1Inventory() {
  const db = useDemoDb();
  const all = useMemo(() => inventoryRows(db), [db]);
  const [draft, setDraft] = useState<Filters>(EMPTY);
  const [applied, setApplied] = useState<Filters>(EMPTY);
  const rows = useMemo(() => apply(all, applied), [all, applied]);
  const materials = [...new Set(all.map((r) => r.materialName))].sort((a, b) => a.localeCompare(b, 'vi'));
  const dirty = JSON.stringify(draft) !== JSON.stringify(EMPTY) || JSON.stringify(applied) !== JSON.stringify(EMPTY);

  function exportCsv() {
    downloadCsv(
      `ton-kho-${DEMO_TODAY}.csv`,
      ['Mã lô', 'Nguyên liệu', 'Nhà cung cấp', 'Số bao', 'Tồn còn (g)', 'NSX', 'HSD', 'Trạng thái', 'Cảnh báo', 'Lý do'],
      rows.map((r) => [r.lotCode, r.materialName, r.supplier, r.bagCount, r.remainingG, r.mfgDate, r.expDate, r.expired ? 'Hết hạn — khóa xuất' : STATUS_LABEL[r.status], r.level ? ALERT_LEVEL[r.level].label : '', r.reason ?? '']),
    );
    notify.success('Đã xuất CSV', `${rows.length} lô · khối lượng theo gram (số nguyên)`);
  }

  const columns: Column<InventoryRow>[] = [
    { key: 'lot', header: 'Mã lô', cell: (r) => <span className="font-mono font-semibold whitespace-nowrap">{r.lotCode}</span>, sortValue: (r) => r.lotCode },
    {
      key: 'mat',
      header: 'Nguyên liệu',
      cell: (r) => (
        <>
          <span className="block">{r.materialName}</span>
          <span className="block text-caption text-text-muted">{r.bagCount} bao · {r.packagingSpec} · {r.supplier}</span>
        </>
      ),
      sortValue: (r) => r.materialName,
    },
    { key: 'rem', header: 'Tồn còn', align: 'right', cell: (r) => <span className="whitespace-nowrap">{formatWeight(r.remainingG)}</span>, sortValue: (r) => r.remainingG },
    { key: 'exp', header: 'HSD', cell: (r) => <span className="tabular whitespace-nowrap">{formatDate(r.expDate)}</span>, sortValue: (r) => r.expDate },
    { key: 'st', header: 'Trạng thái', cell: (r) => (r.expired ? <BagStatusBadge status={BagStatus.EXPIRED} /> : <LotStatusBadge status={r.status} />) },
    { key: 'lv', header: 'Cảnh báo', cell: (r) => (r.level ? <AlertLevelLabel level={r.level} reason={r.reason} /> : <span className="text-text-muted">—</span>), sortValue: (r) => (r.level ? { red: 0, orange: 1, yellow: 2 }[r.level] : 3) },
  ];

  return (
    <>
      <PageHeader
        title="Tồn kho & cảnh báo"
        description={`Tồn vật lý tại ngày ${formatDate(DEMO_TODAY)} · khối lượng lưu số nguyên gram, hiển thị quy đổi (BR-WGT-01/02)`}
        actionsHint={EXCEL_REASON}
        actions={
          <>
            <Button variant="secondary" icon={FileSpreadsheet} disabled disabledReason={EXCEL_REASON}>
              Xuất Excel
            </Button>
            <Button variant="secondary" icon={FileText} onClick={exportCsv} disabled={rows.length === 0} disabledReason={rows.length === 0 ? 'Không có dòng để xuất' : undefined}>
              Xuất CSV
            </Button>
          </>
        }
      />
      <FilterBar
        dirty={dirty}
        onApply={() => setApplied(draft)}
        onClear={() => {
          setDraft(EMPTY);
          setApplied(EMPTY);
        }}
      >
        <SelectField label="Nguyên liệu" value={draft.material} onValueChange={(v) => setDraft({ ...draft, material: v })} options={[{ value: 'all', label: 'Tất cả' }, ...materials.map((m) => ({ value: m, label: m }))]} className="w-64" />
        <SelectField label="Trạng thái" value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v })} options={[{ value: 'all', label: 'Tất cả' }, ...Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label })), { value: EXPIRED, label: 'Hết hạn — khóa xuất' }]} className="w-64" />
        <SelectField
          label="Mức cảnh báo"
          value={draft.level}
          onValueChange={(v) => setDraft({ ...draft, level: v })}
          options={[{ value: 'all', label: 'Tất cả' }, ...(['red', 'orange', 'yellow'] as AlertLevel[]).map((l) => ({ value: l, label: ALERT_LEVEL[l].label })), { value: 'none', label: 'Không cảnh báo' }]}
          className="w-56"
        />
        <DateField label="HSD từ" value={draft.expFrom} onChange={(e) => setDraft({ ...draft, expFrom: e.target.value })} max={draft.expTo || undefined} />
        <DateField label="HSD đến" value={draft.expTo} onChange={(e) => setDraft({ ...draft, expTo: e.target.value })} min={draft.expFrom || undefined} />
      </FilterBar>
      <DataTable
        caption="Bảng tồn theo lô nguyên liệu"
        columns={columns}
        rows={rows}
        rowKey={(r) => r.lotCode}
        rowClassName={(r) => (r.level ? `border-l-4 ${ALERT_LEVEL[r.level].bar}` : 'border-l-4 border-l-transparent')}
        empty={<EmptyState icon={PackageX} title="Không có lô khớp bộ lọc" description="Thử nới điều kiện lọc hoặc bấm Xóa lọc." />}
      />
      <p className="mt-3 text-caption text-text-muted">
        Mức cảnh báo theo đề xuất DOCX §10 (Đỏ: hết hạn/QC Không đạt · Cam: HSD &lt; 30 ngày · Vàng: HSD &lt; 90 ngày hoặc chờ QC &gt; 7 ngày) — PROPOSED, chờ Bên đặt hàng chốt (OPEN_QUESTIONS Q-DSH-01).
      </p>
    </>
  );
}
