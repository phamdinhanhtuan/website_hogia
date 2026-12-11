'use client';

import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { DataTable, type Column } from '@/components/data/data-table';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { Alert } from '@/components/feedback/alert';
import { EmptyState } from '@/components/feedback/state-panels';
import { TextareaField } from '@/components/forms/textarea-field';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/shared/button';
import { LotStatusBadge } from '@/components/shared/status-badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useActor } from '@/features/demo/use-actor';
import { FEFO_VIOLATION_TEXT, type FefoViolation } from '@/lib/business-rules';
import { cn } from '@/lib/cn';
import { errorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/format';
import { notify } from '@/lib/toast';
import { hasAnyRole } from '@/lib/roles';
import { formatWeight } from '@/lib/weight';
import { demoIssue, demoWarehouse, useDemoDb } from '@/mocks/demo-db';
import { Role } from '@/types/auth';
import { LotStatus } from '@/types/inventory';
import type { Lot, OverrideRequest } from '@/types/wms';
import { reconcile } from './t5-approval';

type Decision =
  | { kind: 'override'; approve: boolean; item: OverrideRequest }
  | { kind: 'lot'; item: Lot };

const STATUS_TEXT = { PENDING: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Đã từ chối' } as const;
const TABS = ['override', 'lot', 'history'] as const;
/** docs/05 §Approval/Override: chỉ Trưởng kho duyệt lô (BR-QC-01) và quyết định ngoại lệ (BR-FEFO-03). */
const DECIDER_ONLY = 'Chỉ Trưởng kho được quyết định (BR-QC-01, BR-FEFO-03)';
type Tab = (typeof TABS)[number];

/** P3 — Duyệt ngoại lệ & phê duyệt lô (Trưởng kho). Từ chối (D) trái — Duyệt (C) phải; ghi chú tùy chọn. */
export function P3Approvals() {
  const db = useDemoDb();
  const actor = useActor();
  const canDecide = hasAnyRole(actor.roles, [Role.TRUONG_KHO]);
  const [tab, setTab] = useState<Tab>('override');
  const [decision, setDecision] = useState<Decision | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  function openDecision(d: Decision) {
    setDecision(d);
    setNote('');
    setError(undefined);
  }

  const pendingOv = db.overrides.filter((o) => o.status === 'PENDING');
  const history = db.overrides.filter((o) => o.status !== 'PENDING');
  const pendingLots = db.lots.filter((l) => l.status === LotStatus.PENDING_APPROVAL);

  async function decide() {
    if (!decision) return;
    setBusy(true);
    try {
      if (decision.kind === 'override') {
        await demoIssue.decideOverride(decision.item.id, decision.approve, note, actor);
        (decision.approve ? notify.success : notify.info)(decision.approve ? 'Đã duyệt ngoại lệ' : 'Đã từ chối ngoại lệ', decision.item.lotCode);
      } else {
        await demoWarehouse.approveQuarantine(decision.item.lotCode, actor);
        notify.success('Đã chuyển biệt trữ QC', `${decision.item.lotCode} — Tem Vàng`);
      }
      setDecision(null);
      setNote('');
    } catch (e) {
      // Lỗi hiện trong dialog (VD yêu cầu đã được xử lý ở tab khác) — toast bị lớp phủ modal che
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const ovColumns: Column<OverrideRequest>[] = [
    { key: 'at', header: 'Thời gian', cell: (o) => <span className="tabular whitespace-nowrap">{formatDateTime(o.requestedAt)}</span>, sortValue: (o) => Date.parse(o.requestedAt) },
    { key: 'who', header: 'Người xin', cell: (o) => o.requestedBy },
    {
      key: 'lot',
      header: 'Lô / bao',
      cell: (o) => (
        <>
          <span className="block font-mono font-semibold">{o.lotCode}</span>
          <span className="block text-caption text-text-muted">
            {o.materialName} · {o.orderCode} lô {o.batchNo}
          </span>
        </>
      ),
    },
    {
      key: 'why',
      header: 'Vi phạm & lý do',
      cell: (o) => (
        <>
          <span className="block text-caption text-text-muted">{FEFO_VIOLATION_TEXT[o.violation as FefoViolation] ?? o.violation}</span>
          <span className="block">{o.reason}</span>
        </>
      ),
    },
    {
      key: 'act',
      header: <span className="sr-only">Thao tác</span>,
      headerClassName: 'w-1',
      cell: (o) => (
        <div className="flex items-center justify-end gap-6 whitespace-nowrap">
          <Button size="sm" variant="danger" disabled={!canDecide} disabledReason={DECIDER_ONLY} onClick={() => openDecision({ kind: 'override', approve: false, item: o })}>
            Từ chối<span className="sr-only"> ngoại lệ {o.lotCode}</span>
          </Button>
          <Button size="sm" variant="confirm" disabled={!canDecide} disabledReason={DECIDER_ONLY} onClick={() => openDecision({ kind: 'override', approve: true, item: o })}>
            Duyệt<span className="sr-only"> ngoại lệ {o.lotCode}</span>
          </Button>
        </div>
      ),
    },
  ];

  const histColumns: Column<OverrideRequest>[] = [
    { key: 'at', header: 'Xin lúc', cell: (o) => <span className="tabular whitespace-nowrap">{formatDateTime(o.requestedAt)}</span>, sortValue: (o) => Date.parse(o.requestedAt) },
    { key: 'lot', header: 'Lô', cell: (o) => <span className="font-mono">{o.lotCode}</span> },
    { key: 'who', header: 'Người xin', cell: (o) => o.requestedBy },
    { key: 'st', header: 'Kết quả', cell: (o) => <span className={cn('font-semibold', o.status === 'APPROVED' ? 'text-success' : 'text-danger')}>{STATUS_TEXT[o.status]}</span> },
    { key: 'by', header: 'Người quyết định', cell: (o) => (o.decidedBy ? `${o.decidedBy} · ${formatDateTime(o.decidedAt!)}` : '—') },
    { key: 'note', header: 'Ghi chú', cell: (o) => o.decisionNote || <span className="text-text-muted">—</span> },
  ];

  const lotColumns: Column<Lot>[] = [
    { key: 'lot', header: 'Lô', cell: (l) => <span className="font-mono font-semibold">{l.lotCode}</span>, sortValue: (l) => l.lotCode },
    { key: 'mat', header: 'Nguyên liệu', cell: (l) => l.materialName },
    { key: 'qty', header: 'Khối lượng', align: 'right', cell: (l) => formatWeight(l.bagCount * l.bagWeightG) },
    {
      key: 'rec',
      header: 'Đối soát Cảng / TK1 / TK2',
      cell: (l) => {
        const r = reconcile(db, l);
        return (
          <span className="text-caption">
            {r.port ? '✔' : '✖'} Cảng · {r.tk1 ? '✔' : '✖'} TK1 · {r.tk2 ? '✔' : '✖'} TK2 ({r.scanned}/{r.bags.length})
            {l.crossCheckNote && <span className="block text-warning-fg">{l.crossCheckNote}</span>}
          </span>
        );
      },
    },
    { key: 'st', header: 'Trạng thái', cell: (l) => <LotStatusBadge status={l.status} /> },
    {
      key: 'act',
      header: <span className="sr-only">Thao tác</span>,
      headerClassName: 'w-1',
      cell: (l) => (
        <div className="flex items-center justify-end gap-6 whitespace-nowrap">
          <Button size="sm" variant="danger" disabled disabledReason="Chưa có quy tắc từ chối duyệt biệt trữ trong docs/06 — chờ BA (OPEN_QUESTIONS)">
            Từ chối<span className="sr-only"> lô {l.lotCode}</span>
          </Button>
          <Button size="sm" variant="confirm" disabled={!canDecide} disabledReason={DECIDER_ONLY} onClick={() => openDecision({ kind: 'lot', item: l })}>
            Duyệt<span className="sr-only"> lô {l.lotCode}</span>
          </Button>
        </div>
      ),
    },
  ];

  const tabLabel: Record<Tab, string> = {
    override: `Ngoại lệ xuất kho (${pendingOv.length})`,
    lot: `Lô chờ duyệt biệt trữ (${pendingLots.length})`,
    history: `Lịch sử ngoại lệ (${history.length})`,
  };

  const danger = decision?.kind === 'override' && !decision.approve;
  return (
    <>
      <PageHeader title="Phê duyệt lô & ngoại lệ" description="Yêu cầu mới đến realtime (toast + chấm đỏ trên chuông). Ghi chú quyết định là tùy chọn; mọi quyết định ghi audit." />
      {!canDecide && (
        <Alert tone="info" title="Chế độ chỉ xem">
          {DECIDER_ONLY}. Vai trò của bạn xem được danh sách và lịch sử để giám sát.
        </Alert>
      )}
      <Tabs value={tab} onValueChange={(v) => setTab(TABS.find((t) => t === v) ?? 'override')}>
        <TabsList aria-label="Loại yêu cầu">
          {TABS.map((t) => (
            <TabsTrigger key={t} value={t}>
              {tabLabel[t]}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="override">
          <DataTable caption="Yêu cầu xuất ngoại lệ chờ duyệt" columns={ovColumns} rows={pendingOv} rowKey={(o) => o.id} empty={<EmptyState icon={ShieldCheck} title="Không có ngoại lệ chờ duyệt" />} />
        </TabsContent>
        <TabsContent value="lot">
          <DataTable caption="Lô chờ duyệt chuyển biệt trữ" columns={lotColumns} rows={pendingLots} rowKey={(l) => l.lotCode} empty={<EmptyState icon={ShieldCheck} title="Không có lô chờ duyệt" description="Lô xuất hiện sau khi Thủ kho 2 hoàn tất kiểm chéo." />} />
        </TabsContent>
        <TabsContent value="history">
          <DataTable caption="Lịch sử quyết định ngoại lệ" columns={histColumns} rows={history} rowKey={(o) => o.id} />
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={!!decision}
        tone={danger ? 'danger' : 'confirm'}
        title={
          decision?.kind === 'override'
            ? `${decision.approve ? 'Duyệt' : 'Từ chối'} ngoại lệ — ${decision.item.lotCode}?`
            : decision
              ? `Duyệt chuyển biệt trữ QC — ${decision.item.lotCode}?`
              : ''
        }
        confirmLabel={danger ? 'Từ chối' : 'Duyệt'}
        loading={busy}
        error={error}
        onCancel={() => setDecision(null)}
        onConfirm={decide}
      >
        {decision?.kind === 'override' && (
          <div className="flex flex-col gap-3">
            <p>
              Bao xin lấy <b className="font-mono">{decision.item.pickedBagQr}</b> thay cho <b className="font-mono">{decision.item.expectedBagQr}</b>. Lý do: {decision.item.reason}
            </p>
            <TextareaField label="Ghi chú (tùy chọn)" value={note} onChange={(e) => setNote(e.target.value)} className="[&_textarea]:min-h-20" />
          </div>
        )}
        {decision?.kind === 'lot' && (
          <p>
            {decision.item.lotCode} ({decision.item.bagCount} bao) chuyển <b>Biệt trữ QC — Tem Vàng</b>, khóa xuất cho tới khi QC kết luận (BR-QC-01).
          </p>
        )}
      </ConfirmDialog>
    </>
  );
}
