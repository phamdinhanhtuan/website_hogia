'use client';

import { useEffect, useRef, useState } from 'react';
import { Factory, Lock, Plus } from 'lucide-react';
import { DataTable, type Column } from '@/components/data/data-table';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { Progress } from '@/components/feedback/progress';
import { EmptyState } from '@/components/feedback/state-panels';
import { FormSection } from '@/components/forms/form-section';
import { TextField } from '@/components/forms/text-field';
import { ActionBar } from '@/components/layout/action-bar';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/shared/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useActor } from '@/features/demo/use-actor';
import { BATCHES_PER_ORDER, bomHasErrors, MATERIALS_PER_BATCH, validateBom, type BomDraftRow } from '@/lib/business-rules';
import { cn } from '@/lib/cn';
import { errorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/format';
import { notify } from '@/lib/toast';
import { formatWeight } from '@/lib/weight';
import { demoProduction, useDemoDb } from '@/mocks/demo-db';
import { BatchStatus, type ProductionOrder } from '@/types/wms';

const STATUS: Record<ProductionOrder['status'], { label: string; cls: string }> = {
  DRAFT: { label: 'Nháp', cls: 'bg-surface-muted text-text border border-border' },
  RELEASED: { label: 'Đã phát hành', cls: 'bg-info-soft text-info-fg' },
  COMPLETED: { label: 'Hoàn tất', cls: 'bg-success-soft text-success-fg' },
};

const NEW = 'new';

/** P4 — Lệnh sản xuất & BOM (WBS 4.1, BR-PRD-01/02, BR-WGT-01). */
export function P4Orders() {
  const db = useDemoDb();
  const [editing, setEditing] = useState<ProductionOrder | typeof NEW | null>(null);
  // Đổi danh sách ↔ form làm mất nút vừa bấm → khi quay về danh sách, trả focus cho đúng nút đã mở form.
  const returnTo = useRef<string | null>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (editing || !returnTo.current) return;
    const key = returnTo.current;
    returnTo.current = null;
    const btn = document.querySelector<HTMLElement>(`[data-open-order="${CSS.escape(key)}"]`);
    (btn ?? listHeading.current)?.focus();
  }, [editing]);
  const openForm = (o: ProductionOrder | typeof NEW) => {
    returnTo.current = o === NEW ? NEW : o.code;
    setEditing(o);
  };

  if (editing) return <OrderForm key={editing === NEW ? NEW : editing.code} order={editing === NEW ? null : editing} onClose={() => setEditing(null)} />;

  const columns: Column<ProductionOrder>[] = [
    { key: 'code', header: 'Mã lệnh', cell: (o) => <span className="font-mono font-semibold">{o.code}</span>, sortValue: (o) => o.code },
    { key: 'prod', header: 'Sản phẩm', cell: (o) => o.productName, sortValue: (o) => o.productName },
    { key: 'st', header: 'Trạng thái', cell: (o) => <span className={cn('inline-flex rounded-full px-3 py-0.5 text-label', STATUS[o.status].cls)}>{STATUS[o.status].label}</span> },
    {
      key: 'prog',
      header: 'Tiến độ lô',
      cell: (o) => {
        const done = o.batches.filter((b) => b.status === BatchStatus.COMPLETED).length;
        return o.status === 'DRAFT' ? (
          <span className="text-text-muted">Chưa phát hành</span>
        ) : (
          <div className="flex min-w-48 items-center gap-3">
            <Progress value={done} max={o.batchCount} label={`Tiến độ ${o.code}`} className="flex-1" />
            <span className="tabular text-caption whitespace-nowrap">{done}/{o.batchCount}</span>
          </div>
        );
      },
    },
    { key: 'by', header: 'Người tạo', cell: (o) => <span className="whitespace-nowrap">{o.createdBy} · {formatDateTime(o.createdAt)}</span>, sortValue: (o) => Date.parse(o.createdAt) },
    {
      key: 'act',
      header: <span className="sr-only">Thao tác</span>,
      headerClassName: 'w-1',
      cell: (o) => (
        <div className="flex justify-end">
          <Button size="sm" variant="secondary" data-open-order={o.code} onClick={() => openForm(o)}>
            {o.status === 'DRAFT' ? 'Sửa' : 'Xem'}
            <span className="sr-only"> lệnh {o.code}</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Lệnh sản xuất & BOM"
        headingRef={listHeading}
        description={`Mỗi lệnh ${BATCHES_PER_ORDER} lô, mỗi lô ${MATERIALS_PER_BATCH} nguyên liệu (BR-PRD-01). Định mức và dung sai nhập theo gram.`}
        actions={
          <Button variant="primary" icon={Plus} data-open-order={NEW} onClick={() => openForm(NEW)}>
            Tạo lệnh sản xuất
          </Button>
        }
      />
      <DataTable
        caption="Danh sách lệnh sản xuất"
        columns={columns}
        rows={db.orders}
        rowKey={(o) => o.code}
        empty={
          <EmptyState
            icon={Factory}
            title="Chưa có lệnh sản xuất"
            description="Tạo lệnh đầu tiên với công thức BOM 4 nguyên liệu."
            action={
              <Button variant="primary" icon={Plus} onClick={() => openForm(NEW)}>
                Tạo lệnh sản xuất
              </Button>
            }
          />
        }
      />
    </>
  );
}

function toRows(order: ProductionOrder | null): BomDraftRow[] {
  if (order?.bom.length) return order.bom.map((b) => ({ materialName: b.materialName, standardG: b.standardG, minG: b.minG, maxG: b.maxG }));
  return Array.from({ length: MATERIALS_PER_BATCH }, () => ({ materialName: '', standardG: null, minG: null, maxG: null }));
}

/** Kiểu trường đã chốt/đóng băng (07-components §Form): nền surface-muted + icon khóa; vẫn focus/đọc được. */
const LOCKED = 'border-border bg-surface-muted read-only:cursor-default';

function GramInput({ label, value, onChange, readOnly, invalid }: { label: string; value: number | null; onChange: (v: number | null) => void; readOnly: boolean; invalid?: boolean }) {
  return (
    <div className="flex flex-col items-end gap-0.5">
      <input
        aria-label={label}
        inputMode="numeric"
        readOnly={readOnly}
        value={value ?? ''}
        onChange={(e) => {
          const t = e.target.value.replace(/\D/g, '');
          onChange(t ? Number(t) : null);
        }}
        aria-invalid={invalid || undefined}
        className={cn(
          'h-input w-36 rounded-sm border bg-surface px-3 text-right text-body tabular outline-none focus-visible:outline-3 focus-visible:outline-primary-500',
          readOnly ? LOCKED : invalid ? 'border-danger' : 'border-border-strong',
        )}
      />
      <span className="text-caption text-text-muted tabular">{value ? formatWeight(value) : '—'}</span>
    </div>
  );
}

function OrderForm({ order, onClose }: { order: ProductionOrder | null; onClose: () => void }) {
  const db = useDemoDb();
  const actor = useActor();
  const readOnly = !!order && order.status !== 'DRAFT';
  // Vào form: focus ô đầu tiên (đang soạn) hoặc tiêu đề (chỉ xem) — nút đã bấm ở danh sách không còn trên trang
  const heading = useRef<HTMLHeadingElement>(null);
  const productInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    (readOnly ? heading.current : productInput.current)?.focus();
  }, [readOnly]);
  const [productName, setProductName] = useState(order?.productName ?? '');
  const [rows, setRows] = useState<BomDraftRow[]>(() => toRows(order));
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState<'draft' | 'release' | null>(null);
  const [confirmRelease, setConfirmRelease] = useState(false);
  const materials = [...new Set(db.lots.map((l) => l.materialName))].sort((a, b) => a.localeCompare(b, 'vi'));

  const releaseCheck = validateBom(productName, rows, true);
  const draftCheck = validateBom(productName, rows, false);
  // Lỗi dòng hiện ngay khi dòng đã nhập đủ 4 ô; các dòng còn trống chỉ báo sau khi bấm lưu/phát hành
  const rowDone = (r: BomDraftRow) => !!r.materialName && r.standardG !== null && r.minG !== null && r.maxG !== null;
  const rowError = (i: number) => (touched || rowDone(rows[i]) ? releaseCheck.rows[i] : undefined);
  const firstRow = Object.keys(releaseCheck.rows).map(Number).sort((a, b) => a - b)[0];
  const releaseBlock = bomHasErrors(releaseCheck)
    ? (releaseCheck.product ?? (firstRow !== undefined ? `Dòng ${firstRow + 1}: ${releaseCheck.rows[firstRow]}` : releaseCheck.form))
    : undefined;

  const set = (i: number, patch: Partial<BomDraftRow>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const bom = () => rows.filter((r) => r.materialName).map((r) => ({ materialName: r.materialName, standardG: r.standardG ?? 0, minG: r.minG ?? 0, maxG: r.maxG ?? 0 }));

  async function save(release: boolean) {
    setTouched(true);
    setBusy(release ? 'release' : 'draft');
    try {
      const code = await demoProduction.saveOrder({ code: order?.code, productName, bom: bom() }, release, actor);
      notify.success(release ? 'Đã phát hành lệnh sản xuất' : 'Đã lưu nháp', `${code}${release ? ` · ${BATCHES_PER_ORDER} lô — Thủ kho bắt đầu cân lô 1` : ''}`);
      onClose();
    } catch (e) {
      notify.error('Không lưu được', errorMessage(e));
    } finally {
      setBusy(null);
      setConfirmRelease(false);
    }
  }

  return (
    <>
      <PageHeader headingRef={heading} title={order ? `${order.code} · ${order.productName}` : 'Tạo lệnh sản xuất'} description={readOnly ? 'Lệnh đã phát hành — chỉ xem, không sửa BOM.' : 'Nhập khối lượng theo gram (số nguyên); hệ thống hiển thị quy đổi kg/g.'} />
      <div className="flex flex-col gap-6 pb-6">
        <FormSection title="Thông tin lệnh" description={`Mỗi lệnh tự sinh ${BATCHES_PER_ORDER} lô pha chế khi phát hành.`}>
          <TextField ref={productInput} label="Tên sản phẩm" required value={productName} onChange={(e) => setProductName(e.target.value)} locked={readOnly} error={touched ? releaseCheck.product : undefined} className="max-w-xl" />
        </FormSection>
        <FormSection
          title={`Công thức BOM (${MATERIALS_PER_BATCH} nguyên liệu / lô)`}
          description={
            <>
              Định mức lý thuyết và khoảng dung sai cân [min, max] cho phép (BR-PRD-02). Dạng nhập % hay tuyệt đối đang chờ BA chốt (docs/06 §G.4) — hiện nhập trực tiếp min/max theo gram.
            </>
          }
        >
          {touched && releaseCheck.form && <Alert tone="danger" title={releaseCheck.form} />}
          <table className="w-full text-body">
            <thead className="text-left text-label text-text-muted">
              <tr>
                <th scope="col" className="w-12 min-w-12 py-2 pr-3">#</th>
                <th scope="col" className="w-[44%] py-2">Nguyên liệu</th>
                <th scope="col" className="py-2 pl-4 text-right">Định mức (g)</th>
                <th scope="col" className="py-2 pl-4 text-right">Min (g)</th>
                <th scope="col" className="py-2 pl-4 text-right">Max (g)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-border align-top">
                  <td className="py-3 pr-3 text-text-muted tabular">{i + 1}</td>
                  <td className="py-3 pr-4">
                    {readOnly ? (
                      <div className={cn('flex h-input items-center gap-2 rounded-sm border px-3 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-primary-500', LOCKED)}>
                        <Lock aria-hidden className="size-4 shrink-0 text-text-muted" />
                        <input readOnly aria-label={`Nguyên liệu dòng ${i + 1}`} value={r.materialName} className="h-full min-w-0 flex-1 bg-transparent text-body text-text outline-none" />
                      </div>
                    ) : (
                      <Select value={r.materialName || undefined} onValueChange={(v) => set(i, { materialName: v })}>
                        <SelectTrigger aria-label={`Nguyên liệu dòng ${i + 1}`} className={cn('!h-input w-full rounded-sm bg-surface text-body', rowError(i) ? 'border-danger' : 'border-border-strong')}>
                          <SelectValue placeholder="Chọn nguyên liệu" />
                        </SelectTrigger>
                        <SelectContent>
                          {materials.map((m) => (
                            <SelectItem key={m} value={m} className="text-body">
                              {m}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    {rowError(i) && <p role="alert" className="mt-1 text-caption text-danger">{rowError(i)}</p>}
                  </td>
                  <td className="py-3 pl-4"><GramInput label={`Định mức dòng ${i + 1}`} value={r.standardG} onChange={(v) => set(i, { standardG: v })} readOnly={readOnly} invalid={!!rowError(i)} /></td>
                  <td className="py-3 pl-4"><GramInput label={`Min dòng ${i + 1}`} value={r.minG} onChange={(v) => set(i, { minG: v })} readOnly={readOnly} invalid={!!rowError(i)} /></td>
                  <td className="py-3 pl-4"><GramInput label={`Max dòng ${i + 1}`} value={r.maxG} onChange={(v) => set(i, { maxG: v })} readOnly={readOnly} invalid={!!rowError(i)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </FormSection>
      </div>
      <ActionBar
        className="-mx-6 -mb-6"
        left={
          <Button variant="ghost" onClick={onClose}>
            {readOnly ? 'Quay lại' : 'Hủy'}
          </Button>
        }
        hint={!readOnly ? releaseBlock : undefined}
        danger={
          !readOnly && (
            <Button
              variant="primary"
              loading={busy === 'draft'}
              disabled={busy === 'release' || bomHasErrors(draftCheck)}
              disabledReason={bomHasErrors(draftCheck) ? (draftCheck.product ?? 'Sửa dòng BOM đang lỗi trước khi lưu') : busy === 'release' ? 'Đang phát hành lệnh…' : undefined}
              onClick={() => save(false)}
            >
              Lưu nháp
            </Button>
          )
        }
        primary={
          !readOnly && (
            <Button
              variant="confirm"
              disabled={!!busy || !!releaseBlock}
              disabledReason={releaseBlock ?? (busy === 'draft' ? 'Đang lưu nháp…' : undefined)}
              onClick={() => {
                setTouched(true);
                if (!releaseBlock) setConfirmRelease(true);
              }}
            >
              Phát hành lệnh
            </Button>
          )
        }
      />
      <ConfirmDialog open={confirmRelease} tone="confirm" title="Phát hành lệnh sản xuất?" confirmLabel="Phát hành lệnh" loading={busy === 'release'} onCancel={() => setConfirmRelease(false)} onConfirm={() => save(true)}>
        Hệ thống sinh {BATCHES_PER_ORDER} lô pha chế × {MATERIALS_PER_BATCH} nguyên liệu cho <b>{productName}</b>. Sau khi phát hành không sửa BOM được.
      </ConfirmDialog>
    </>
  );
}
