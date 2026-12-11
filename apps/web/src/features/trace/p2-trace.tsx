'use client';

import { useState } from 'react';
import { FileDown, Route, Search } from 'lucide-react';
import { Alert } from '@/components/feedback/alert';
import { EmptyState } from '@/components/feedback/state-panels';
import { SearchField } from '@/components/forms/search-field';
import { SegmentedControl } from '@/components/forms/segmented-control';
import { Drawer } from '@/components/layout/drawer';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/shared/button';
import { downloadCsv } from '@/lib/csv';
import { formatDateTime } from '@/lib/format';
import { notify } from '@/lib/toast';
import { useDemoDb } from '@/mocks/demo-db';
import { detectKind, NODE_LABEL, traceBackward, traceForward, type TraceNode } from './trace-model';
import { TraceTree } from './trace-tree';

type Direction = 'backward' | 'forward';
const DIRECTIONS = [
  { value: 'backward', label: 'Ngược (từ thành phẩm)' },
  { value: 'forward', label: 'Xuôi (từ nguyên liệu)' },
] as const;

function flatten(n: TraceNode, level = 0, out: (string | number)[][] = []) {
  out.push([level, NODE_LABEL[n.type], n.title, n.subtitle ?? '', (n.details ?? []).map((d) => `${d.label}: ${d.value}`).join(' | ')]);
  n.children.forEach((c) => flatten(c, level + 1, out));
  return out;
}

/** P2 — Truy xuất 2 chiều (WBS 5.1, BR-TRC-01). */
export function P2Trace() {
  const db = useDemoDb();
  const [direction, setDirection] = useState<Direction>('backward');
  const [input, setInput] = useState('');
  const [query, setQuery] = useState<{ code: string; direction: Direction } | null>(null);
  const [selected, setSelected] = useState<TraceNode | null>(null);

  const kind = query ? detectKind(db, query.code) : null;
  const mismatch = query && kind && ((query.direction === 'backward' && kind === 'raw') || (query.direction === 'forward' && kind === 'fg'));
  const tree = query && !mismatch ? (query.direction === 'backward' ? traceBackward(db, query.code) : traceForward(db, query.code)) : null;

  const related = selected
    ? db.audit.filter((a) => {
        const key = selected.title.split(' ')[0];
        return a.entityId === selected.title || a.entityId.startsWith(key) || a.summary.includes(key);
      })
    : [];

  return (
    <>
      <PageHeader
        title="Truy xuất 2 chiều"
        description="Ngược: mã lô thành phẩm → bao nguyên liệu → lô kho → phiếu nhập cảng. Xuôi: mã lô/bao nguyên liệu → các lô sản xuất → thành phẩm (BR-TRC-01)."
        actions={
          <Button
            variant="secondary"
            icon={FileDown}
            disabled={!tree}
            disabledReason={!tree ? 'Tra cứu một mã trước' : undefined}
            onClick={() => {
              if (!tree || !query) return;
              downloadCsv(`truy-xuat-${query.code.replace(/[^A-Z0-9-]/gi, '_')}.csv`, ['Cấp', 'Loại', 'Mã', 'Mô tả', 'Chi tiết'], flatten(tree));
              notify.success('Đã xuất báo cáo truy xuất', `${query.code} · CSV`);
            }}
          >
            Xuất báo cáo truy xuất
          </Button>
        }
      />
      <form
        role="search"
        className="mb-6 flex flex-wrap items-end gap-4 rounded-lg border border-border bg-surface p-4 shadow-card"
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim()) setQuery({ code: input.trim().toUpperCase(), direction });
        }}
      >
        <SegmentedControl label="Chiều truy xuất" value={direction} onValueChange={setDirection} options={DIRECTIONS} />
        <SearchField
          label={direction === 'backward' ? 'Mã lô thành phẩm' : 'Mã lô kho hoặc mã QR bao'}
          value={input}
          onValueChange={setInput}
          placeholder={direction === 'backward' ? 'VD TP2026-012-06' : 'VD LOT2026-0118 hoặc LOT2026-0118-16/40-…'}
          inputClassName="font-mono"
          className="min-w-0 flex-1 basis-[360px]"
          autoComplete="off"
          spellCheck={false}
        />
        <Button type="submit" variant="primary" icon={Search} disabled={!input.trim()} disabledReason={!input.trim() ? 'Nhập mã cần tra' : undefined}>
          Tra cứu
        </Button>
      </form>

      {!query && <EmptyState icon={Route} title="Nhập mã để truy xuất" description="Gợi ý dữ liệu demo: TP2026-012-06 (ngược) · LOT2026-0118 (xuôi)." />}
      {mismatch && (
        <Alert tone="warning" title="Mã không khớp chiều truy xuất">
          {kind === 'fg' ? 'Đây là mã lô thành phẩm — chọn chiều Ngược.' : 'Đây là mã lô/bao nguyên liệu — chọn chiều Xuôi.'}
        </Alert>
      )}
      {query && !mismatch && !tree && <EmptyState icon={Search} title={`Không tìm thấy “${query.code}”`} description="Mã lô thành phẩm chỉ có sau khi lô hoàn tất đóng gói." />}
      {tree && (
        <ul aria-label="Cây truy xuất" className="max-w-[1100px]">
          {/* key: mỗi lần tra mã khác dựng lại cây → trạng thái mở/thu gọn không dính từ kết quả trước */}
          <TraceTree key={`${query?.direction}:${tree.id}`} node={tree} defaultOpenDepth={3} onSelect={setSelected} />
        </ul>
      )}

      <Drawer open={!!selected} onOpenChange={(o) => !o && setSelected(null)} title={selected ? `${NODE_LABEL[selected.type]} · ${selected.title}` : ''} description={selected?.subtitle}>
        {selected && (
          <div className="flex flex-col gap-5">
            {selected.details && selected.details.length > 0 && (
              <dl className="grid grid-cols-[160px_1fr] gap-x-4 gap-y-2 text-body">
                {selected.details.map((d) => (
                  <div key={d.label} className="contents">
                    <dt className="text-text-muted">{d.label}</dt>
                    <dd>{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <section>
              <h3 className="mb-2 text-label">Audit liên quan ({related.length})</h3>
              {related.length === 0 ? (
                <p className="text-caption text-text-muted">Không có bản ghi audit khớp mã này trong dữ liệu demo.</p>
              ) : (
                <ol className="flex flex-col gap-2">
                  {related.slice(0, 20).map((a) => (
                    <li key={a.id} className="rounded-sm border border-border px-3 py-2 text-caption">
                      <p className="font-semibold">{a.summary}</p>
                      <p className="text-text-muted">
                        {a.fullName} · {formatDateTime(a.at)} · {a.action}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        )}
      </Drawer>
    </>
  );
}
