'use client';

import { useState } from 'react';
import { ArrowRight, CircleCheck, Factory, PackageCheck, ScanLine, TriangleAlert } from 'lucide-react';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { EmptyState } from '@/components/feedback/state-panels';
import { Progress } from '@/components/feedback/progress';
import { toGram, WeightInput, type WeightUnit } from '@/components/forms/weight-input';
import { ActionBar } from '@/components/layout/action-bar';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { ScanSheet } from '@/components/scan/scan-sheet';
import { Button } from '@/components/shared/button';
import { BackAction, Panel } from '@/features/tablet/common';
import { useActor } from '@/features/demo/use-actor';
import { isWithinRange } from '@/lib/business-rules';
import { cn } from '@/lib/cn';
import { errorMessage } from '@/lib/errors';
import { bagSeqLabel } from '@/lib/qr';
import { notify, vibrate } from '@/lib/toast';
import { formatWeight } from '@/lib/weight';
import { demoProduction, useDemoDb } from '@/mocks/demo-db';
import { BatchStatus, type Batch, type ProductionOrder } from '@/types/wms';
import { currentBatch } from './current-batch';

/** T8 — Cân bóc tách lẻ (WBS 4.2–4.4, BR-WGT-01…03, BR-SPL-01, BR-PRD-03). */
export function T8Weighing() {
  const db = useDemoDb();
  const current = currentBatch(db);
  if (!current) {
    return (
      <TabletScreen title="Cân pha chế" backHref="/tablet" actionBar={<ActionBar left={<BackAction label="Hủy" />} />}>
        <EmptyState icon={Factory} title="Không có lô pha chế đang chờ cân" description="Lệnh sản xuất cần được Trưởng kho phát hành trước." />
      </TabletScreen>
    );
  }
  const { order, batch } = current;
  const idx = batch.items.findIndex((i) => i.actualG === undefined);
  if (idx === -1) return <BatchSummary order={order} batch={batch} />;
  return <WeighItem key={`${order.code}-${batch.no}-${idx}`} order={order} batch={batch} idx={idx} />;
}

function Header({ order, batch, idx }: { order: ProductionOrder; batch: Batch; idx: number }) {
  const doneItems = batch.items.filter((i) => i.actualG !== undefined).length;
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-card">
      <p className="flex flex-wrap items-center gap-2 text-body">
        <span>Lệnh <b>{order.code}</b></span>
        <ArrowRight aria-hidden className="size-4 text-text-muted" />
        <span>Lô <b className="tabular">{batch.no}/{order.batchCount}</b></span>
        <ArrowRight aria-hidden className="size-4 text-text-muted" />
        <span>NL <b className="tabular">{Math.min(idx + 1, batch.items.length)}/{batch.items.length}</b></span>
        <span className="ml-auto text-caption text-text-muted">{order.productName}</span>
      </p>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="mb-1 text-caption text-text-muted">Lô pha chế ({batch.no - 1} đã xong)</p>
          <Progress value={batch.no - 1} max={order.batchCount} label="Tiến độ lô" />
        </div>
        <div>
          <p className="mb-1 text-caption text-text-muted">Nguyên liệu lô này ({doneItems}/{batch.items.length})</p>
          <Progress value={doneItems} max={batch.items.length} label="Tiến độ nguyên liệu" tone="success" />
        </div>
      </div>
    </div>
  );
}

function WeighItem({ order, batch, idx }: { order: ProductionOrder; batch: Batch; idx: number }) {
  const db = useDemoDb();
  const actor = useActor();
  const item = batch.items[idx];
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState<WeightUnit>(item.standardG >= 1000 ? 'kg' : 'g');
  const [verified, setVerified] = useState<Set<string>>(new Set());
  const [scanFor, setScanFor] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const grams = toGram(value, unit);
  const { bags, allocation } = demoProduction.plan(db, item.materialName, grams ?? item.standardG, { orderCode: order.code, batchNo: batch.no });
  const planBags = (allocation ?? []).map((a) => ({ a, bag: bags.find((b) => b.id === a.bagId)! }));
  const split = planBags.length > 1;
  const inRange = grams !== null && isWithinRange(grams, item.minG, item.maxG);
  const unverified = planBags.filter((p) => !verified.has(p.bag.id));

  const block = !allocation
    ? 'Tồn các bao không đủ định mức'
    : unverified.length
      ? `Quét xác nhận bao ${bagSeqLabel(unverified[0].bag.seq, unverified[0].bag.total)}`
      : grams === null
        ? 'Nhập khối lượng đã cân'
        : !inRange
          ? `Ngoài dung sai ${formatWeight(item.minG)} – ${formatWeight(item.maxG)}`
          : undefined;

  function onCode(raw: string) {
    const target = planBags.find((p) => p.bag.id === scanFor);
    if (!target) return;
    if (raw.trim().toUpperCase() !== target.bag.qr) {
      vibrate('error');
      setScanError(`Không đúng bao cần cân. Cần: ${target.bag.lotCode} · ${bagSeqLabel(target.bag.seq, target.bag.total)}`);
      return;
    }
    vibrate('ok');
    setScanError(null);
    const next = new Set(verified).add(target.bag.id);
    setVerified(next);
    notify.success(`Đã xác nhận bao ${bagSeqLabel(target.bag.seq, target.bag.total)}`);
    // BR-SPL-01: bao trước lấy hết → tự mở yêu cầu quét bao kế tiếp
    const pending = planBags.find((p) => !next.has(p.bag.id));
    setScanFor(pending ? pending.bag.id : null);
  }

  async function confirm() {
    if (grams === null) return;
    setBusy(true);
    try {
      await demoProduction.dispense(order.code, batch.no, idx, grams, [...verified], actor);
      notify.success(`Đã ghi ${item.materialName}`, `${formatWeight(grams)} · lô ${batch.no}/${order.batchCount}`);
    } catch (e) {
      notify.error('Không ghi được khối lượng', errorMessage(e));
    } finally {
      setBusy(false);
      setConfirmOpen(false);
    }
  }

  return (
    <TabletScreen
      title="Cân pha chế"
      backHref="/tablet"
      actionBar={
        <ActionBar
          left={<BackAction label="Hủy" />}
          hint={block}
          primary={
            <Button size="lg" variant="confirm" disabled={!!block} disabledReason={block} onClick={() => setConfirmOpen(true)}>
              Xác nhận khối lượng
            </Button>
          }
        />
      }
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4">
        <Header order={order} batch={batch} idx={idx} />
        <div className="grid grid-cols-[minmax(0,1fr)_380px] gap-4">
          <Panel>
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <p className="text-h2">{item.materialName}</p>
              <p className="text-body text-text-muted">
                Định mức <b className="text-display tabular text-text">{formatWeight(item.standardG)}</b>
              </p>
            </div>
            <WeightInput label="Khối lượng đã cân (gõ tay từ cân độc lập)" value={value} unit={unit} onChange={setValue} onUnitChange={setUnit} range={{ minG: item.minG, maxG: item.maxG }} autoFocus />
          </Panel>
          <Panel title="Bao sử dụng">
            {split && planBags[0] && (
              <Alert tone="warning" title="Cân gộp nhiều bao (Split-Bag)" className="mb-3">
                Bao {bagSeqLabel(planBags[0].bag.seq, planBags[0].bag.total)} còn {formatWeight(planBags[0].bag.remainingG)} — lấy hết, cần cân bù {formatWeight((grams ?? item.standardG) - planBags[0].a.takeG)} từ bao kế tiếp.
              </Alert>
            )}
            {!allocation && <Alert tone="danger" title="Không đủ tồn">Tổng tồn các bao xuất được không đủ định mức (INSUFFICIENT_BAG_WEIGHT).</Alert>}
            <ul className="flex flex-col gap-3">
              {planBags.map(({ a, bag }, i) => {
                const ok = verified.has(bag.id);
                return (
                  <li key={bag.id} className={cn('flex flex-wrap items-center gap-3 rounded-md border-2 p-3', ok ? 'border-success bg-success-soft' : 'border-border')}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-muted text-label">{i + 1}</span>
                    <div className="min-w-44 flex-1">
                      <p className="font-mono text-body font-semibold whitespace-nowrap">{bag.lotCode.slice(-4)} · {bagSeqLabel(bag.seq, bag.total)}</p>
                      <p className="text-caption text-text-muted">
                        Lấy <b className="tabular text-text">{formatWeight(a.takeG)}</b> / còn {formatWeight(bag.remainingG)}
                        {a.consumed && ' · dùng hết (CONSUMED)'}
                      </p>
                    </div>
                    {ok ? (
                      <CircleCheck role="img" aria-label="Đã xác nhận" className="ml-auto size-7 shrink-0 text-success" />
                    ) : (
                      <Button size="sm" variant="secondary" icon={ScanLine} className="ml-auto shrink-0" onClick={() => { setScanError(null); setScanFor(bag.id); }}>
                        Quét bao
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
            {split && (
              <p className="mt-3 border-t border-border pt-3 text-right text-body">
                Tổng: <b className="tabular">{formatWeight(planBags.reduce((s, p) => s + p.a.takeG, 0))}</b>
              </p>
            )}
          </Panel>
        </div>
      </div>

      <ScanSheet
        open={!!scanFor}
        onOpenChange={(o) => {
          if (!o) {
            setScanFor(null);
            setScanError(null);
          }
        }}
        title="Quét bao nguyên liệu"
        description={(() => {
          const t = planBags.find((p) => p.bag.id === scanFor);
          return t ? `Cần: ${t.bag.lotCode} · bao ${bagSeqLabel(t.bag.seq, t.bag.total)}` : undefined;
        })()}
        manualHint={planBags.find((p) => p.bag.id === scanFor)?.bag.qr}
        onCode={onCode}
        feedback={scanError ? <Alert tone="danger" title="Sai bao">{scanError}</Alert> : undefined}
      />
      <ConfirmDialog open={confirmOpen} tone="confirm" title="Xác nhận khối lượng?" confirmLabel="Xác nhận khối lượng" loading={busy} onCancel={() => setConfirmOpen(false)} onConfirm={confirm}>
        {item.materialName}: <b>{grams !== null ? formatWeight(grams) : '—'}</b> ({planBags.length} bao). Khối lượng trừ vào bao và ghi lịch sử cân trong cùng một giao dịch.
      </ConfirmDialog>
    </TabletScreen>
  );
}

function BatchSummary({ order, batch }: { order: ProductionOrder; batch: Batch }) {
  const actor = useActor();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const next = batch.status === BatchStatus.DISPENSED ? 'Chuyển Khâu phụ' : 'Hoàn tất đóng gói & cấp mã lô TP';

  async function advance() {
    setBusy(true);
    try {
      const fg = await demoProduction.advance(order.code, batch.no, actor);
      if (fg) notify.success('Đã cấp mã lô thành phẩm', fg);
      else notify.success('Đã chuyển Khâu phụ', `Lô ${batch.no}/${order.batchCount}`);
    } catch (e) {
      notify.error('Không chuyển được', errorMessage(e));
    } finally {
      setBusy(false);
      setOpen(false);
    }
  }

  return (
    <TabletScreen
      title="Tổng kết lô pha chế"
      backHref="/tablet"
      actionBar={<ActionBar left={<BackAction />} primary={<Button size="lg" variant="confirm" icon={PackageCheck} onClick={() => setOpen(true)}>{next}</Button>} />}
    >
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4">
        <Header order={order} batch={batch} idx={batch.items.length} />
        <Alert tone={batch.status === BatchStatus.DISPENSED ? 'success' : 'info'} title={batch.status === BatchStatus.DISPENSED ? `Đã cân đủ ${batch.items.length} nguyên liệu` : 'Lô đang ở Khâu phụ'}>
          {batch.status === BatchStatus.DISPENSED ? 'Chuyển sang Khâu phụ để tiếp tục.' : 'Hoàn tất đóng gói để cấp mã lô thành phẩm liên kết toàn bộ nguyên liệu đã xuất (BR-PRD-03).'}
        </Alert>
        <Panel title="Nguyên liệu đã cân">
          <table className="w-full text-body">
            <thead className="text-left text-label text-text-muted">
              <tr><th className="py-2">Nguyên liệu</th><th className="py-2 text-right">Định mức</th><th className="py-2 text-right">Thực cân</th><th className="py-2">Bao</th></tr>
            </thead>
            <tbody>
              {batch.items.map((i) => (
                <tr key={i.materialName} className="border-t border-border">
                  <td className="py-2">{i.materialName}</td>
                  <td className="py-2 text-right tabular">{formatWeight(i.standardG)}</td>
                  <td className="py-2 text-right font-semibold tabular">{formatWeight(i.actualG!)}</td>
                  <td className="py-2 font-mono text-caption">{i.usages.map((u) => u.bagQr.split('-').slice(-2, -1)[0]).join(' + ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>
      <ConfirmDialog open={open} tone="confirm" title={`${next}?`} confirmLabel={next} loading={busy} onCancel={() => setOpen(false)} onConfirm={advance}>
        {batch.status === BatchStatus.DISPENSED ? (
          <>Lô {batch.no}/{order.batchCount} chuyển trạng thái <b>Khâu phụ</b>.</>
        ) : (
          <>
            <TriangleAlert aria-hidden className="mr-1 inline size-4 text-warning" />
            Hoàn tất đóng gói và cấp <b>mã lô thành phẩm</b> cho lô {batch.no}/{order.batchCount}. Không hoàn tác.
          </>
        )}
      </ConfirmDialog>
    </TabletScreen>
  );
}
