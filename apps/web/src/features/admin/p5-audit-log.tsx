'use client';

import { useMemo, useState } from 'react';
import { Eye, FileText, ScrollText } from 'lucide-react';
import { DataTable, type Column } from '@/components/data/data-table';
import { FilterBar } from '@/components/data/filter-bar';
import { EmptyState } from '@/components/feedback/state-panels';
import { DateField } from '@/components/forms/date-field';
import { SelectField } from '@/components/forms/select-field';
import { Drawer } from '@/components/layout/drawer';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/shared/button';
import { cn } from '@/lib/cn';
import { downloadCsv } from '@/lib/csv';
import { formatDateTime } from '@/lib/format';
import { ROLE_INFO } from '@/lib/roles';
import { notify } from '@/lib/toast';
import { useDemoDb } from '@/mocks/demo-db';
import { AuditAction, type AuditEntry } from '@/types/wms';

const ACTION_LABEL: Record<AuditAction, string> = {
  [AuditAction.CREATE]: 'Thêm',
  [AuditAction.UPDATE]: 'Sửa',
  [AuditAction.STATE_CHANGE]: 'Đổi trạng thái',
  [AuditAction.OVERRIDE]: 'Ngoại lệ',
};

interface Filters {
  user: string;
  entity: string;
  action: string;
  from: string;
  to: string;
}
const EMPTY: Filters = { user: 'all', entity: 'all', action: 'all', from: '', to: '' };

/** Đầu ngày theo giờ VN (ms). Dữ liệu lẫn dạng `…+07:00` và `…Z` → luôn so sánh theo thời điểm, không so chuỗi. */
const DAY_MS = 86_400_000;
const vnDayStart = (isoDate: string) => Date.parse(`${isoDate}T00:00:00+07:00`);

/** P5 — Audit log CHỈ ĐỌC (BR-AUDIT-01/02): lọc user/entity/thời gian, diff cũ/mới 2 cột. Không có nút sửa/xóa. */
export function P5AuditLog() {
  const db = useDemoDb();
  const [draft, setDraft] = useState<Filters>(EMPTY);
  const [f, setF] = useState<Filters>(EMPTY);
  const [selected, setSelected] = useState<AuditEntry | null>(null);

  const users = [...new Map(db.audit.map((a) => [a.username, a.fullName])).entries()];
  const entities = [...new Set(db.audit.map((a) => a.entity))].sort();
  const rows = useMemo(() => {
    const from = f.from ? vnDayStart(f.from) : -Infinity;
    const to = f.to ? vnDayStart(f.to) + DAY_MS : Infinity;
    return db.audit.filter((a) => {
      const t = Date.parse(a.at);
      return (
        (f.user === 'all' || a.username === f.user) &&
        (f.entity === 'all' || a.entity === f.entity) &&
        (f.action === 'all' || a.action === f.action) &&
        t >= from &&
        t < to
      );
    });
  }, [db.audit, f]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(EMPTY) || JSON.stringify(f) !== JSON.stringify(EMPTY);

  const columns: Column<AuditEntry>[] = [
    { key: 'at', header: 'Thời điểm', cell: (a) => <span className="tabular whitespace-nowrap">{formatDateTime(a.at)}</span>, sortValue: (a) => Date.parse(a.at) },
    {
      key: 'u',
      header: 'Người thực hiện',
      cell: (a) => (
        <>
          <span className="block whitespace-nowrap">{a.fullName}</span>
          <span className="block text-caption text-text-muted">{ROLE_INFO[a.role]?.label ?? a.role}</span>
        </>
      ),
      sortValue: (a) => a.fullName,
    },
    { key: 'ac', header: 'Hành động', cell: (a) => <span className={cn('whitespace-nowrap', a.action === AuditAction.OVERRIDE && 'font-semibold text-warning-fg')}>{ACTION_LABEL[a.action]}</span> },
    {
      key: 'e',
      header: 'Đối tượng',
      cell: (a) => (
        <>
          <span className="block font-mono text-caption text-text-muted">{a.entity}</span>
          <span className="block font-mono">{a.entityId}</span>
        </>
      ),
    },
    { key: 's', header: 'Nội dung', cell: (a) => a.summary },
    { key: 'd', header: 'Thiết bị · IP', cell: (a) => <span className="text-caption whitespace-nowrap">{a.device} · {a.ip}</span> },
    {
      key: 'act',
      header: <span className="sr-only">Thao tác</span>,
      headerClassName: 'w-1',
      // Nút thật cho bàn phím/trình đọc màn hình — bấm cả dòng chỉ là lối tắt cho chuột
      cell: (a) => (
        <Button size="sm" variant="secondary" icon={Eye} onClick={() => setSelected(a)}>
          Xem diff<span className="sr-only"> {a.entity} {a.entityId}</span>
        </Button>
      ),
    },
  ];

  const keys = selected ? [...new Set([...Object.keys(selected.before ?? {}), ...Object.keys(selected.after ?? {})])] : [];
  const show = (v: string | number | boolean | null | undefined) => (v === undefined ? '—' : v === null ? 'null' : String(v));

  return (
    <>
      <PageHeader
        title="Audit log"
        description="Nhật ký chỉ đọc, chỉ thêm — không sửa, không xóa (BR-AUDIT-01/02). Bấm “Xem diff” (hoặc cả dòng) để xem giá trị cũ/mới."
        actions={
          <Button
            variant="secondary"
            icon={FileText}
            disabled={rows.length === 0}
            disabledReason={rows.length === 0 ? 'Không có dòng để xuất' : undefined}
            onClick={() => {
              downloadCsv('audit-log.csv', ['Thời điểm', 'Tài khoản', 'Họ tên', 'Vai trò', 'Hành động', 'Bảng', 'Mã', 'Nội dung', 'Thiết bị', 'IP'], rows.map((a) => [a.at, a.username, a.fullName, a.role, a.action, a.entity, a.entityId, a.summary, a.device, a.ip]));
              notify.success('Đã xuất CSV', `${rows.length} bản ghi audit`);
            }}
          >
            Xuất CSV
          </Button>
        }
      />
      <FilterBar
        dirty={dirty}
        onApply={() => setF(draft)}
        onClear={() => {
          setDraft(EMPTY);
          setF(EMPTY);
        }}
      >
        <SelectField label="Người thực hiện" value={draft.user} onValueChange={(v) => setDraft({ ...draft, user: v })} options={[{ value: 'all', label: 'Tất cả' }, ...users.map(([u, n]) => ({ value: u, label: `${n} (${u})` }))]} className="w-64" />
        <SelectField label="Đối tượng" value={draft.entity} onValueChange={(v) => setDraft({ ...draft, entity: v })} options={[{ value: 'all', label: 'Tất cả' }, ...entities.map((e) => ({ value: e, label: e }))]} className="w-56" />
        <SelectField label="Hành động" value={draft.action} onValueChange={(v) => setDraft({ ...draft, action: v })} options={[{ value: 'all', label: 'Tất cả' }, ...Object.entries(ACTION_LABEL).map(([value, label]) => ({ value, label }))]} className="w-48" />
        <DateField label="Từ ngày" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} max={draft.to || undefined} />
        <DateField label="Đến ngày" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} min={draft.from || undefined} />
      </FilterBar>
      <DataTable caption="Nhật ký audit" columns={columns} rows={rows} rowKey={(a) => a.id} onRowClick={setSelected} empty={<EmptyState icon={ScrollText} title="Không có bản ghi khớp bộ lọc" />} />

      <Drawer open={!!selected} onOpenChange={(o) => !o && setSelected(null)} title={selected ? `${ACTION_LABEL[selected.action]} · ${selected.entity} ${selected.entityId}` : ''} description={selected ? `${selected.fullName} · ${formatDateTime(selected.at)} · ${selected.device} · ${selected.ip}` : undefined}>
        {selected && (
          <div className="flex flex-col gap-4">
            <p>{selected.summary}</p>
            {keys.length === 0 ? (
              <p className="text-caption text-text-muted">Bản ghi không có diff trường (thao tác tạo mới / ghi nhận sự kiện).</p>
            ) : (
              <table className="w-full text-body">
                <caption className="sr-only">So sánh giá trị cũ và mới</caption>
                <thead className="bg-surface-muted">
                  <tr className="h-10">
                    <th scope="col" className="px-3 text-left font-semibold">Trường</th>
                    <th scope="col" className="px-3 text-left font-semibold">Giá trị cũ</th>
                    <th scope="col" className="px-3 text-left font-semibold">Giá trị mới</th>
                  </tr>
                </thead>
                <tbody>
                  {keys.map((k) => {
                    const b = show(selected.before?.[k]);
                    const a = show(selected.after?.[k]);
                    const changed = b !== a;
                    return (
                      <tr key={k} className="border-t border-border">
                        <th scope="row" className="px-3 py-2 text-left font-mono text-caption font-normal">{k}</th>
                        <td className={cn('px-3 py-2 font-mono', changed && 'bg-danger-soft line-through decoration-danger/60')}>{b}</td>
                        <td className={cn('px-3 py-2 font-mono', changed && 'bg-success-soft font-semibold')}>{a}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </Drawer>
    </>
  );
}
