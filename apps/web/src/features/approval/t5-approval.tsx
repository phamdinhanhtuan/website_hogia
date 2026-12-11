'use client';

import { useState } from 'react';
import { Check, ShieldCheck, X } from 'lucide-react';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { EmptyState } from '@/components/feedback/state-panels';
import { ActionBar } from '@/components/layout/action-bar';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { Button } from '@/components/shared/button';
import { BagStatusBadge, LotStatusBadge } from '@/components/shared/status-badge';
import { BackAction, InfoGrid, Panel } from '@/features/tablet/common';
import { useActor } from '@/features/demo/use-actor';
import { errorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { bagSeqLabel } from '@/lib/qr';
import { notify } from '@/lib/toast';
import { formatWeight } from '@/lib/weight';
import { bagsOfLot, demoWarehouse, useDemoDb, type DemoDb } from '@/mocks/demo-db';
import { BagStatus, LotStatus } from '@/types/inventory';
import { ReceiptStatus, type Lot } from '@/types/wms';
import { OverrideAlert } from './override-alert';

const AFTER_LABEL: BagStatus[] = [BagStatus.LABELED, BagStatus.CROSS_CHECKED, BagStatus.QUARANTINE];

/**
 * Dữ liệu đối soát 3 bên Cảng / Thủ kho 1 / Thủ kho 2 cho 1 lô (BR-QC-01).
 * Số bao kho luôn bằng số bao cảng (lệch thì đã phải lập biên bản ở lớp 2 — BR-RCV-07), nên chênh lệch
 * cần đối soát là số bao Thủ kho 2 KHÔNG quét được khi hoàn tất kiểm chéo; `missing` = null khi chưa hoàn tất.
 */
export function reconcile(db: DemoDb, lot: Lot) {
  const r = db.receipts.find((x) => x.code === lot.receiptCode);
  const bags = bagsOfLot(db, lot.lotCode);
  const scanned = bags.filter((b) => b.status === BagStatus.CROSS_CHECKED || b.status === BagStatus.QUARANTINE).length;
  return {
    port: r ? r.status !== ReceiptStatus.DRAFT : false,
    tk1: bags.length > 0 && bags.every((b) => AFTER_LABEL.includes(b.status)),
    tk2: bags.length > 0 && scanned === bags.length,
    scanned,
    missing: lot.status === LotStatus.CREATED ? null : bags.length - scanned,
    bags,
  };
}

function MissingCell({ missing }: { missing: number | null }) {
  if (missing === null) return <span className="text-text-muted">Chưa hoàn tất</span>;
  if (missing === 0) return <>0</>;
  return <span className="font-semibold text-danger">Thiếu {missing} bao</span>;
}

function Mark({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-flex items-center gap-1 font-semibold text-success"><Check aria-hidden className="size-5" />Đạt</span>
  ) : (
    <span className="inline-flex items-center gap-1 font-semibold text-danger"><X aria-hidden className="size-5" />Chưa</span>
  );
}

/** T5 — Trưởng kho: dashboard đối soát & duyệt chuyển biệt trữ QC (WBS 3.4, 3.5). */
export function T5Approval() {
  const db = useDemoDb();
  const [code, setCode] = useState<string | null>(null);
  const lot = db.lots.find((l) => l.lotCode === code);
  if (lot) return <LotDetail key={lot.lotCode} lot={lot} onBack={() => setCode(null)} />;
  const rows = db.lots.filter((l) => l.status === LotStatus.PENDING_APPROVAL || (l.status === LotStatus.CREATED && l.split));
  return (
    <TabletScreen title="Duyệt chuyển biệt trữ QC" backHref="/tablet" actionBar={<ActionBar left={<BackAction />} />}>
      <OverrideAlert />
      <div className="mx-auto mt-4 flex max-w-[1100px] flex-col gap-4">
        <h2 className="text-h2">Đối soát lô nhập kho</h2>
        {rows.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="Không có lô chờ duyệt" />
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
            <table className="w-full text-body">
              <thead className="bg-surface-muted text-left text-label">
                <tr>
                  <th scope="col" className="px-4 py-3">Lô</th>
                  <th scope="col" className="px-4 py-3">Cảng</th>
                  <th scope="col" className="px-4 py-3">Thủ kho 1</th>
                  <th scope="col" className="px-4 py-3">Thủ kho 2</th>
                  <th scope="col" className="px-4 py-3">Chênh lệch</th>
                  <th scope="col" className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((l) => {
                  const r = reconcile(db, l);
                  return (
                    <tr key={l.lotCode} className="border-t border-border">
                      <td className="px-4 py-3">
                        <p className="font-mono font-semibold">{l.lotCode}</p>
                        <p className="text-caption text-text-muted">{l.materialName}</p>
                      </td>
                      <td className="px-4 py-3"><Mark ok={r.port} /></td>
                      <td className="px-4 py-3"><Mark ok={r.tk1} /></td>
                      <td className="px-4 py-3"><Mark ok={r.tk2} /><span className="block text-caption text-text-muted tabular">{r.scanned}/{r.bags.length} bao</span></td>
                      <td className="px-4 py-3 tabular"><MissingCell missing={r.missing} /></td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="secondary" onClick={() => setCode(l.lotCode)}>Xem</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </TabletScreen>
  );
}

function LotDetail({ lot, onBack }: { lot: Lot; onBack: () => void }) {
  const db = useDemoDb();
  const actor = useActor();
  const r = reconcile(db, lot);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ready = lot.status === LotStatus.PENDING_APPROVAL;
  const reason = !ready ? 'Thủ kho 2 chưa hoàn tất kiểm chéo' : undefined;

  async function approve() {
    setBusy(true);
    try {
      await demoWarehouse.approveQuarantine(lot.lotCode, actor);
      notify.success('Đã chuyển biệt trữ QC', `${lot.lotCode} — Tem Vàng, khóa xuất`);
      onBack();
    } catch (e) {
      notify.error('Không duyệt được', errorMessage(e));
    } finally {
      setBusy(false);
      setOpen(false);
    }
  }

  return (
    <TabletScreen
      title={lot.lotCode}
      onBack={onBack}
      actionBar={
        <ActionBar
          left={<BackAction onClick={onBack} />}
          hint={reason}
          primary={<Button size="lg" variant="confirm" disabled={!ready} disabledReason={reason} onClick={() => setOpen(true)}>Duyệt chuyển biệt trữ QC</Button>}
        />
      }
    >
      <OverrideAlert />
      <div className="mx-auto mt-4 flex max-w-[1100px] flex-col gap-5">
        {lot.crossCheckNote && (
          <Alert tone="warning" title="Thủ kho 2 hoàn tất kiểm chéo chưa đủ bao">
            {lot.crossCheckNote}
          </Alert>
        )}
        <Panel title={lot.materialName} actions={<LotStatusBadge status={lot.status} />}>
          <InfoGrid
            cols={4}
            items={[
              { label: 'Nhà cung cấp', value: lot.supplier },
              { label: 'Số bao', value: `${lot.bagCount} × ${lot.packagingSpec}` },
              { label: 'Tổng khối lượng', value: formatWeight(lot.bagCount * lot.bagWeightG) },
              { label: 'HSD', value: formatDate(lot.expDate) },
              { label: 'Cảng (lớp 1)', value: <Mark ok={r.port} /> },
              { label: 'Thủ kho 1 (dán tem)', value: <Mark ok={r.tk1} /> },
              { label: 'Thủ kho 2 (kiểm chéo)', value: <Mark ok={r.tk2} /> },
              { label: 'Chênh lệch kiểm chéo', value: <MissingCell missing={r.missing} /> },
            ]}
          />
        </Panel>
        <Panel title={`Bao (${r.bags.length})`}>
          {/* Nhãn trạng thái bao rộng ~150px: Tablet dọc 2 cột, ngang 3 cột, PC 4 cột */}
          <ul className="grid grid-cols-2 gap-2 min-[900px]:grid-cols-3 desktop:grid-cols-4">
            {r.bags.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border px-3 py-2">
                <span className="text-label tabular">{bagSeqLabel(b.seq, b.total)}</span>
                <BagStatusBadge status={b.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <ConfirmDialog open={open} tone="confirm" title="Duyệt chuyển biệt trữ QC?" confirmLabel="Duyệt chuyển biệt trữ QC" loading={busy} onCancel={() => setOpen(false)} onConfirm={approve}>
        {lot.lotCode} ({lot.bagCount} bao) chuyển <b>Biệt trữ QC — Tem Vàng</b>, khóa xuất cứng cho tới khi QC có kết luận.
      </ConfirmDialog>
    </TabletScreen>
  );
}
