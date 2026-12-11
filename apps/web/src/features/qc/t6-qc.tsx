'use client';

import { useState } from 'react';
import { CircleCheck, CircleX, FlaskConical } from 'lucide-react';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { EmptyState } from '@/components/feedback/state-panels';
import { TextareaField } from '@/components/forms/textarea-field';
import { ActionBar } from '@/components/layout/action-bar';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { Button } from '@/components/shared/button';
import { QcTag } from '@/components/shared/status-badge';
import { BackAction, InfoGrid, ListCard, Panel } from '@/features/tablet/common';
import { useActor } from '@/features/demo/use-actor';
import { QC_PENDING_WARNING_DAYS } from '@/lib/business-rules';
import { errorMessage } from '@/lib/errors';
import { formatDate, formatDateTime } from '@/lib/format';
import { notify } from '@/lib/toast';
import { formatWeight } from '@/lib/weight';
import { demoWarehouse, lotRemainingG, qcQueue, qcWaitingDays, useDemoDb } from '@/mocks/demo-db';
import { LotStatus } from '@/types/inventory';
import type { Lot } from '@/types/wms';

/** T6 — QC kiểm nghiệm lô Biệt trữ (WBS 3.4, BR-QC-02/03, BR-JOB-03). */
export function T6Qc() {
  const db = useDemoDb();
  const [code, setCode] = useState<string | null>(null);
  const lot = db.lots.find((l) => l.lotCode === code);
  if (lot) return <QcDetail key={lot.lotCode} lot={lot} onBack={() => setCode(null)} />;
  const queue = qcQueue(db);
  const decided = db.lots.filter((l) => l.qcDecidedAt).sort((a, b) => b.qcDecidedAt!.localeCompare(a.qcDecidedAt!)).slice(0, 4);
  return (
    <TabletScreen title="Kiểm nghiệm QC" backHref="/tablet" actionBar={<ActionBar left={<BackAction />} />}>
      <div className="mx-auto flex max-w-[1100px] flex-col gap-6">
        <section>
          <h2 className="mb-3 text-h2">Lô Biệt trữ — Tem Vàng ({queue.length})</h2>
          {queue.length === 0 ? (
            <EmptyState icon={FlaskConical} title="Không có lô chờ kiểm nghiệm" />
          ) : (
            <ul className="flex flex-col gap-3">
              {queue.map((l) => {
                const days = qcWaitingDays(l);
                const late = days > QC_PENDING_WARNING_DAYS;
                return (
                  <ListCard
                    key={l.lotCode}
                    tone={late ? 'warning' : 'neutral'}
                    title={`${l.lotCode} · ${l.materialName}`}
                    meta={`Biệt trữ từ ${formatDate(l.quarantineSince!)} · ${l.bagCount} bao × ${l.packagingSpec}`}
                    badges={late ? <span className="rounded-sm bg-warning-soft px-2 py-0.5 text-label text-warning-fg">⚠ Chờ QC {days} ngày (&gt; {QC_PENDING_WARNING_DAYS} ngày)</span> : <span className="text-label text-text-muted">Chờ {days} ngày</span>}
                    action={<Button size="sm" variant="secondary" onClick={() => setCode(l.lotCode)}>Xem</Button>}
                  />
                );
              })}
            </ul>
          )}
        </section>
        {decided.length > 0 && (
          <section>
            <h2 className="mb-3 text-h2">Kết luận gần đây</h2>
            <ul className="flex flex-col gap-3">
              {decided.map((l) => (
                <ListCard key={l.lotCode} tone={l.status === LotStatus.AVAILABLE ? 'success' : 'danger'} title={`${l.lotCode} · ${l.materialName}`} meta={`${l.qcDecidedBy} · ${formatDateTime(l.qcDecidedAt!)}`} action={<QcTag color={l.status === LotStatus.AVAILABLE ? 'XANH' : 'DO'} />} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </TabletScreen>
  );
}

function QcDetail({ lot, onBack }: { lot: Lot; onBack: () => void }) {
  const db = useDemoDb();
  const actor = useActor();
  const [note, setNote] = useState('');
  const [dialog, setDialog] = useState<'pass' | 'fail' | null>(null);
  const [busy, setBusy] = useState(false);
  const decided = lot.status !== LotStatus.QUARANTINE;

  async function decide(pass: boolean) {
    setBusy(true);
    try {
      await demoWarehouse.qcDecide(lot.lotCode, pass, note, actor);
      (pass ? notify.success : notify.warning)(pass ? 'QC Đạt — Tem Xanh' : 'QC Không đạt — Tem Đỏ', lot.lotCode);
    } catch (e) {
      notify.error('Không cập nhật được', errorMessage(e));
    } finally {
      setBusy(false);
      setDialog(null);
    }
  }

  return (
    <TabletScreen
      title={lot.lotCode}
      onBack={onBack}
      actionBar={
        <ActionBar
          left={<BackAction onClick={onBack} />}
          dangerGap="wide"
          danger={!decided && <Button variant="danger" icon={CircleX} onClick={() => setDialog('fail')}>QC Không đạt</Button>}
          primary={!decided && <Button size="lg" variant="confirm" icon={CircleCheck} onClick={() => setDialog('pass')}>QC Đạt</Button>}
        />
      }
    >
      <div className="mx-auto flex max-w-[1100px] flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-h1">{lot.materialName}</p>
            <p className="text-body text-text-muted">{lot.supplier}</p>
          </div>
          <QcTag color={lot.status === LotStatus.QUARANTINE ? 'VANG' : lot.status === LotStatus.AVAILABLE ? 'XANH' : 'DO'} />
        </div>
        {decided && (
          <Alert tone={lot.status === LotStatus.AVAILABLE ? 'success' : 'danger'} title={lot.status === LotStatus.AVAILABLE ? 'QC Đạt — mở khóa xuất kho' : 'QC Không đạt — khóa vĩnh viễn'}>
            {lot.qcDecidedBy} · {formatDateTime(lot.qcDecidedAt!)}
            {lot.qcNote && <> · {lot.qcNote}</>}
          </Alert>
        )}
        <Panel>
          <InfoGrid
            cols={4}
            items={[
              { label: 'Số bao', value: `${lot.bagCount} × ${lot.packagingSpec}` },
              { label: 'Tồn còn', value: formatWeight(lotRemainingG(db, lot.lotCode)) },
              { label: 'NSX', value: formatDate(lot.mfgDate) },
              { label: 'HSD', value: formatDate(lot.expDate) },
              { label: 'Biệt trữ từ', value: lot.quarantineSince ? formatDate(lot.quarantineSince) : '—' },
              { label: 'Phiếu nhập', value: lot.receiptCode, mono: true },
            ]}
          />
        </Panel>
        {!decided && <TextareaField label="Ghi chú kết quả kiểm nghiệm (tùy chọn)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="VD: Số phiếu kiểm nghiệm, chỉ tiêu không đạt" />}
      </div>
      <ConfirmDialog open={dialog === 'pass'} tone="confirm" title="Xác nhận QC Đạt?" confirmLabel="QC Đạt" loading={busy} onCancel={() => setDialog(null)} onConfirm={() => decide(true)}>
        {lot.lotCode} chuyển <b>Tem Xanh</b>, mở khóa khối lượng còn lại để xuất kho.
      </ConfirmDialog>
      <ConfirmDialog open={dialog === 'fail'} tone="danger" title="Xác nhận QC Không đạt?" confirmLabel="QC Không đạt" loading={busy} onCancel={() => setDialog(null)} onConfirm={() => decide(false)}>
        Lô {lot.lotCode} sẽ chuyển <b>Tem Đỏ và khóa vĩnh viễn</b>. Không thể hoàn tác.
      </ConfirmDialog>
    </TabletScreen>
  );
}
