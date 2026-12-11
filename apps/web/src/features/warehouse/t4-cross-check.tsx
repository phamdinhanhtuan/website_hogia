'use client';

import { useCallback, useState } from 'react';
import { CircleCheck, Keyboard, OctagonAlert, ScanLine } from 'lucide-react';
import { EmptyState } from '@/components/feedback/state-panels';
import { Progress } from '@/components/feedback/progress';
import { TextareaField } from '@/components/forms/textarea-field';
import { ActionBar } from '@/components/layout/action-bar';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { ManualCodeDialog } from '@/components/scan/manual-code-dialog';
import { QrScanner } from '@/components/scan/qr-scanner';
import { Button } from '@/components/shared/button';
import { BackAction, BigCounter, ListCard, Panel } from '@/features/tablet/common';
import { useActor } from '@/features/demo/use-actor';
import { OVERRIDE_REASON_MIN_LENGTH } from '@/lib/business-rules';
import { cn } from '@/lib/cn';
import { errorMessage } from '@/lib/errors';
import { bagSeqLabel } from '@/lib/qr';
import { notify, vibrate } from '@/lib/toast';
import { bagsOfLot, crossCheckQueue, demoWarehouse, useDemoDb } from '@/mocks/demo-db';
import { BagStatus } from '@/types/inventory';
import type { Bag, Lot } from '@/types/wms';

/** T4 — Thủ kho 2: quét kiểm chéo từng QR (WBS 3.3, BR-QR-04). */
export function T4CrossCheck() {
  const db = useDemoDb();
  const [code, setCode] = useState<string | null>(null);
  const queue = crossCheckQueue(db);
  // Lô đã được hoàn tất ở máy khác (không còn trong hàng chờ) → quay về danh sách
  const lot = queue.find((l) => l.lotCode === code);
  if (lot) return <ScanScreen key={lot.lotCode} lot={lot} bags={bagsOfLot(db, lot.lotCode)} onBack={() => setCode(null)} />;
  return (
    <TabletScreen title="Quét kiểm chéo lần 2" backHref="/tablet" actionBar={<ActionBar left={<BackAction />} />}>
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4">
        <h2 className="text-h2">Lô chờ kiểm chéo ({queue.length})</h2>
        {queue.length === 0 ? (
          <EmptyState icon={ScanLine} title="Không có lô chờ kiểm chéo" description="Lô xuất hiện sau khi Thủ kho 1 xác nhận đã dán tem." />
        ) : (
          <ul className="flex flex-col gap-3">
            {queue.map((l) => {
              const bags = bagsOfLot(db, l.lotCode);
              const done = bags.filter((b) => b.status === BagStatus.CROSS_CHECKED).length;
              return (
                <ListCard
                  key={l.lotCode}
                  tone="info"
                  title={`${l.lotCode} · ${l.materialName}`}
                  meta={`Thủ kho 1 đã dán tem ${bags.length}/${bags.length} bao · đã quét ${done}/${bags.length}`}
                  action={<Button size="sm" variant="primary" onClick={() => setCode(l.lotCode)}>Quét</Button>}
                />
              );
            })}
          </ul>
        )}
      </div>
    </TabletScreen>
  );
}

type Feedback = { kind: 'ok' | 'dup'; text: string } | { kind: 'error'; text: string } | null;

function ScanScreen({ lot, bags, onBack }: { lot: Lot; bags: Bag[]; onBack: () => void }) {
  const actor = useActor();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const done = bags.filter((b) => b.status === BagStatus.CROSS_CHECKED).length;
  const complete = done === bags.length;
  const reasonOk = reason.trim().length >= OVERRIDE_REASON_MIN_LENGTH;

  const onCode = useCallback(
    async (raw: string) => {
      try {
        const r = await demoWarehouse.crossCheckScan(lot.lotCode, raw, actor);
        vibrate('ok');
        setFeedback({ kind: r.result === 'ok' ? 'ok' : 'dup', text: `Bao ${bagSeqLabel(r.bag.seq, r.bag.total)} ${r.result === 'ok' ? 'đã xác nhận' : 'đã quét trước đó'}` });
      } catch (e) {
        vibrate('error');
        setFeedback({ kind: 'error', text: errorMessage(e) });
      }
    },
    [lot.lotCode, actor],
  );

  async function finish() {
    setBusy(true);
    try {
      await demoWarehouse.completeCrossCheck(lot.lotCode, reason, actor);
      notify.success('Hoàn tất kiểm chéo', `${lot.lotCode} chờ Trưởng kho duyệt chuyển biệt trữ QC`);
      onBack();
    } catch (e) {
      notify.error('Chưa hoàn tất được', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const blockReason = complete || reasonOk ? undefined : `Quét đủ ${bags.length} bao hoặc nhập lý do thiếu ≥ ${OVERRIDE_REASON_MIN_LENGTH} ký tự`;
  return (
    <TabletScreen
      title={`Kiểm chéo ${lot.lotCode}`}
      onBack={onBack}
      actionBar={
        <ActionBar
          left={
            <>
              <BackAction onClick={onBack} />
              <Button variant="secondary" icon={Keyboard} onClick={() => setManualOpen(true)}>Nhập tay</Button>
            </>
          }
          hint={blockReason}
          primary={
            <Button size="lg" variant="confirm" loading={busy} disabled={!!blockReason} disabledReason={blockReason} onClick={finish}>
              Hoàn tất kiểm chéo
            </Button>
          }
        />
      }
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)_380px] gap-5">
        <div className="flex flex-col gap-4">
          <QrScanner onScan={onCode} />
          <div aria-live="assertive">
            {feedback && (
              <p
                role={feedback.kind === 'error' ? 'alert' : 'status'}
                className={cn(
                  'flex items-center gap-3 rounded-md px-5 py-4 text-h2',
                  feedback.kind === 'ok' && 'bg-success text-text-inverse',
                  feedback.kind === 'dup' && 'bg-info-soft text-info-fg',
                  feedback.kind === 'error' && 'bg-danger text-text-inverse',
                )}
              >
                {feedback.kind === 'error' ? <OctagonAlert aria-hidden className="size-8" /> : <CircleCheck aria-hidden className="size-8" />}
                {feedback.text}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Panel title="Tiến độ">
            <BigCounter value={done} total={bags.length} label="Số bao đã quét" />
            <Progress value={done} max={bags.length} label="Tiến độ kiểm chéo" tone={complete ? 'success' : 'primary'} className="mt-3" />
            <p className="mt-2 text-caption text-text-muted">{lot.materialName}</p>
          </Panel>
          <Panel title="Danh sách bao">
            <ul className="grid grid-cols-5 gap-2">
              {bags.map((b) => (
                <li
                  key={b.id}
                  title={b.qr}
                  className={cn(
                    'grid h-11 place-items-center rounded-sm text-label tabular',
                    b.status === BagStatus.CROSS_CHECKED ? 'bg-success text-text-inverse' : 'border border-border-strong bg-surface text-text',
                  )}
                >
                  {String(b.seq).padStart(2, '0')}
                  {b.status === BagStatus.CROSS_CHECKED && <span className="sr-only"> đã quét</span>}
                </li>
              ))}
            </ul>
          </Panel>
          {!complete && (
            <TextareaField label="Lý do thiếu bao (nếu không đủ)" minLength={OVERRIDE_REASON_MIN_LENGTH} value={reason} onChange={(e) => setReason(e.target.value)} />
          )}
        </div>
      </div>
      <ManualCodeDialog open={manualOpen} onClose={() => setManualOpen(false)} onSubmit={onCode} example={bags.find((b) => b.status !== BagStatus.CROSS_CHECKED)?.qr} />
    </TabletScreen>
  );
}
