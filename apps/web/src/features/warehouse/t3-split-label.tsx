'use client';

import { useRef, useState } from 'react';
import { Camera, Printer, Scissors, Tags } from 'lucide-react';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { EmptyState } from '@/components/feedback/state-panels';
import { ActionBar } from '@/components/layout/action-bar';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { Button } from '@/components/shared/button';
import { QrCode } from '@/components/shared/qr-code';
import { BagStatusBadge } from '@/components/shared/status-badge';
import { BackAction, InfoGrid, ListCard, Panel, Steps } from '@/features/tablet/common';
import { useActor } from '@/features/demo/use-actor';
import { LABEL_PHOTO_REQUIRED, LABEL_SIZE_MM } from '@/lib/config';
import { errorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { bagSeqLabel } from '@/lib/qr';
import { notify } from '@/lib/toast';
import { bagsOfLot, demoWarehouse, splitQueue, useDemoDb } from '@/mocks/demo-db';
import { BagStatus } from '@/types/inventory';
import type { Bag, Lot } from '@/types/wms';

/** T3 — Thủ kho 1: bóc tách lô & in tem, xác nhận dán tem (WBS 3.1–3.3, BR-QR-01…04). */
export function T3SplitLabel() {
  const db = useDemoDb();
  const [code, setCode] = useState<string | null>(null);
  const lot = db.lots.find((l) => l.lotCode === code);
  if (lot) return <LotLabeling key={lot.lotCode} lot={lot} bags={bagsOfLot(db, lot.lotCode)} onBack={() => setCode(null)} />;

  const queue = splitQueue(db);
  return (
    <TabletScreen title="Bóc tách lô & in tem QR" backHref="/tablet" actionBar={<ActionBar left={<BackAction />} />}>
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4">
        <h2 className="text-h2">Lô chờ bóc tách / dán tem ({queue.length})</h2>
        {queue.length === 0 ? (
          <EmptyState icon={Tags} title="Không có lô chờ" description="Lô kho mới xuất hiện sau khi Thủ kho xác nhận nhập kho lớp 2." />
        ) : (
          <ul className="flex flex-col gap-3">
            {queue.map((l) => (
              <ListCard
                key={l.lotCode}
                tone={l.split ? 'info' : 'neutral'}
                title={`${l.lotCode} · ${l.materialName}`}
                meta={`${l.bagCount} bao × ${l.packagingSpec} · ${l.split ? (l.labelsPrintedAt ? 'Đã in tem — chờ xác nhận dán' : 'Đã bóc tách — chờ in tem') : 'Chờ bóc tách'}`}
                action={
                  <Button size="sm" variant="primary" onClick={() => setCode(l.lotCode)}>
                    {l.split ? 'Tiếp tục' : 'Bóc tách'}
                  </Button>
                }
              />
            ))}
          </ul>
        )}
      </div>
    </TabletScreen>
  );
}

function LotLabeling({ lot, bags, onBack }: { lot: Lot; bags: Bag[]; onBack: () => void }) {
  const actor = useActor();
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [photos, setPhotos] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const pending = bags.filter((b) => b.status === BagStatus.CREATED);
  const step = !lot.split ? 0 : !lot.labelsPrintedAt ? 1 : 2;

  async function split() {
    setBusy(true);
    try {
      await demoWarehouse.splitLot(lot.lotCode, actor);
      notify.success(`Đã bóc tách thành ${lot.bagCount} bao`, 'Mã QR định dạng [LOT]-[SEQ]/[TOTAL]-[HASH]');
    } catch (e) {
      notify.error('Không bóc tách được', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function print() {
    window.print();
    try {
      await demoWarehouse.markPrinted(lot.lotCode, actor);
      notify.info('Đã gửi lệnh in tem', `${lot.bagCount} tem · khổ ${LABEL_SIZE_MM.w}×${LABEL_SIZE_MM.h} mm`);
    } catch (e) {
      notify.error('Không ghi nhận được lần in', errorMessage(e));
    }
  }

  async function confirmLabels() {
    setBusy(true);
    try {
      await demoWarehouse.confirmLabels(lot.lotCode, photos, LABEL_PHOTO_REQUIRED, actor);
      notify.success('Đã xác nhận dán tem', 'Chuyển Thủ kho 2 quét kiểm chéo');
      onBack();
    } catch (e) {
      notify.error('Không xác nhận được', errorMessage(e));
    } finally {
      setBusy(false);
      setConfirmOpen(false);
    }
  }

  const needPhoto = LABEL_PHOTO_REQUIRED && photos < 1;
  return (
    <TabletScreen
      title={lot.lotCode}
      onBack={onBack}
      actionBar={
        <ActionBar
          left={
            <>
              <BackAction onClick={onBack} />
              {step === 2 && (
                <Button variant="secondary" icon={Printer} onClick={print}>
                  In lại tem
                </Button>
              )}
              {step === 2 && (
                <Button variant="secondary" icon={Camera} onClick={() => fileRef.current?.click()}>
                  Chụp ảnh minh chứng
                </Button>
              )}
            </>
          }
          hint={step === 2 && needPhoto ? 'Cần ≥ 1 ảnh minh chứng dán tem (cấu hình bắt buộc)' : undefined}
          primary={
            step === 0 ? (
              <Button size="lg" variant="primary" icon={Scissors} loading={busy} onClick={split}>
                Bóc tách thành {lot.bagCount} bao
              </Button>
            ) : step === 1 ? (
              <Button size="lg" variant="primary" icon={Printer} onClick={print}>
                In tem
              </Button>
            ) : (
              <Button size="lg" variant="confirm" disabled={needPhoto || pending.length === 0} disabledReason={needPhoto ? 'Cần ảnh minh chứng' : pending.length === 0 ? 'Không còn bao chờ dán tem' : undefined} onClick={() => setConfirmOpen(true)}>
                Xác nhận đã dán tem
              </Button>
            )
          }
        />
      }
    >
      <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple hidden onChange={(e) => setPhotos((p) => p + (e.target.files?.length ?? 0))} />
      <div className="mx-auto flex max-w-[1100px] flex-col gap-5">
        <Steps steps={['Bóc tách', 'In tem', 'Dán tem']} current={step} />
        <Panel>
          <InfoGrid
            cols={4}
            items={[
              { label: 'Nguyên liệu', value: lot.materialName },
              { label: 'Tổng số bao', value: `${lot.bagCount} bao × ${lot.packagingSpec}` },
              { label: 'HSD', value: formatDate(lot.expDate) },
              { label: 'Phiếu nhập', value: lot.receiptCode, mono: true },
            ]}
          />
        </Panel>
        {step === 0 && (
          <Alert tone="info" title={`Bóc tách lô thành ${lot.bagCount} bao lẻ`}>
            Hệ thống sinh {lot.bagCount} bản ghi bao {bagSeqLabel(1, lot.bagCount)} … {bagSeqLabel(lot.bagCount, lot.bagCount)}, mỗi bao một mã QR.
          </Alert>
        )}
        {step >= 1 && (
          <Panel title={step === 1 ? 'Xem trước tem' : `Dán tem — ${bags.length - pending.length}/${bags.length} bao đã xác nhận`} actions={step === 2 && <span className="text-label text-text-muted">Ảnh minh chứng: {photos}</span>}>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
              {bags.map((b) => (
                <li key={b.id} className="flex gap-3 rounded-md border border-border p-3">
                  <QrCode value={b.qr} size={72} />
                  <div className="min-w-0 text-caption">
                    <p className="text-body font-bold tabular">Bao {bagSeqLabel(b.seq, b.total)}</p>
                    <p className="font-mono break-all">{b.qr}</p>
                    <div className="mt-1"><BagStatusBadge status={b.status} /></div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>

      {/* Vùng in: 1 tem / trang, khổ theo cấu hình (BR-QR-03, CSS @page) */}
      {step >= 1 && (
        <div className="print-area hidden print:block">
          <style>{`@page { size: ${LABEL_SIZE_MM.w}mm ${LABEL_SIZE_MM.h}mm; margin: 0; }`}</style>
          {bags.map((b) => (
            <div key={b.id} style={{ width: `${LABEL_SIZE_MM.w}mm`, height: `${LABEL_SIZE_MM.h}mm`, breakAfter: 'page' }} className="flex items-center gap-[3mm] p-[3mm] text-[9pt] leading-tight">
              <QrCode value={b.qr} size={140} className="!size-[38mm]" />
              <div className="min-w-0">
                <p className="text-[12pt] font-bold">Bao {bagSeqLabel(b.seq, b.total)}</p>
                <p className="font-mono">{b.qr}</p>
                <p className="font-semibold">{lot.materialName}</p>
                <p>{lot.packagingSpec}</p>
                <p>Lô: {lot.lotCode}</p>
                <p>HSD: {formatDate(lot.expDate)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog open={confirmOpen} tone="confirm" title="Xác nhận đã dán tem?" confirmLabel="Xác nhận đã dán tem" loading={busy} onCancel={() => setConfirmOpen(false)} onConfirm={confirmLabels}>
        {pending.length} bao của {lot.lotCode} chuyển trạng thái <b>Đã dán tem</b>, chờ Thủ kho 2 quét kiểm chéo lần 2.
      </ConfirmDialog>
    </TabletScreen>
  );
}
