'use client';

import { useRef, useState } from 'react';
import { Camera, ClipboardCheck, FileWarning, Minus, Plus } from 'lucide-react';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { EmptyState } from '@/components/feedback/state-panels';
import { TextareaField } from '@/components/forms/textarea-field';
import { ActionBar } from '@/components/layout/action-bar';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { Button } from '@/components/shared/button';
import { BackAction, InfoGrid, ListCard, Panel } from '@/features/tablet/common';
import { useActor } from '@/features/demo/use-actor';
import { cn } from '@/lib/cn';
import { errorMessage } from '@/lib/errors';
import { formatDate, formatDateTime } from '@/lib/format';
import { formatWeight } from '@/lib/weight';
import { notify } from '@/lib/toast';
import { demoReceiving, useDemoDb } from '@/mocks/demo-db';
import { ReceiptStatus, type Receipt } from '@/types/wms';

/** T2 — Thủ kho xác nhận lớp 2 (WBS 2.4, BR-RCV-07). */
export function T2WarehouseConfirm() {
  const db = useDemoDb();
  const [code, setCode] = useState<string | null>(null);
  const receipt = db.receipts.find((r) => r.code === code);
  if (receipt) return <CountScreen key={receipt.code} receipt={receipt} onBack={() => setCode(null)} />;

  const waiting = db.receipts.filter((r) => r.status === ReceiptStatus.PORT_CONFIRMED);
  return (
    <TabletScreen title="Xác nhận nhập kho lớp 2" backHref="/tablet" actionBar={<ActionBar left={<BackAction />} />}>
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4">
        <h2 className="text-h2">Phiếu chờ kiểm đếm ({waiting.length})</h2>
        {waiting.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title="Không có phiếu chờ kiểm đếm" description="Phiếu xuất hiện khi Người kiểm hàng cảng chốt lớp 1." />
        ) : (
          <ul className="flex flex-col gap-3">
            {waiting.map((r) => (
              <ListCard
                key={r.code}
                tone="info"
                title={`${r.code} · ${r.confirmed?.materialName}`}
                meta={`${r.supplier} · Dự kiến từ cảng: ${r.confirmed?.bagCount} bao × ${r.confirmed?.packagingSpec} · chốt ${formatDateTime(r.portConfirmedAt!)}`}
                action={
                  <Button size="sm" variant="primary" onClick={() => setCode(r.code)}>
                    Kiểm đếm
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

function CountScreen({ receipt, onBack }: { receipt: Receipt; onBack: () => void }) {
  const actor = useActor();
  const expected = Number(receipt.confirmed!.bagCount);
  const [actual, setActual] = useState(expected);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [note, setNote] = useState('');
  const [photos, setPhotos] = useState(0);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const diff = actual - expected;
  const done = receipt.status !== ReceiptStatus.PORT_CONFIRMED;

  async function confirm() {
    setBusy(true);
    try {
      const lot = await demoReceiving.warehouseConfirm(receipt.code, actual, actor);
      notify.success('Đã xác nhận nhập kho', `Tạo lô kho ${lot} — chờ Thủ kho 1 bóc tách & in tem`);
      onBack();
    } catch (e) {
      notify.error('Không xác nhận được', errorMessage(e));
    } finally {
      setBusy(false);
      setConfirmOpen(false);
    }
  }

  async function report() {
    setBusy(true);
    try {
      await demoReceiving.reportDiscrepancy(receipt.code, actual, note, photos, actor);
      notify.warning('Đã lập biên bản sai lệch', `${receipt.code}: thực tế ${actual}/${expected} bao`);
      onBack();
    } catch (e) {
      notify.error('Không lập được biên bản', errorMessage(e));
    } finally {
      setBusy(false);
      setReportOpen(false);
    }
  }

  const c = receipt.confirmed!;
  return (
    <TabletScreen
      title={`Kiểm đếm ${receipt.code}`}
      onBack={onBack}
      actionBar={
        <ActionBar
          left={<BackAction onClick={onBack} />}
          hint={!done && diff !== 0 ? 'Có chênh lệch — chỉ được lập biên bản sai lệch' : undefined}
          danger={
            !done && (
              <Button variant="danger" icon={FileWarning} onClick={() => setReportOpen(true)}>
                Lập biên bản sai lệch
              </Button>
            )
          }
          primary={
            !done && (
              <Button size="lg" variant="confirm" disabled={diff !== 0} disabledReason={diff !== 0 ? 'Số bao thực tế khác dự kiến' : undefined} onClick={() => setConfirmOpen(true)}>
                Xác nhận nhập kho
              </Button>
            )
          }
        />
      }
    >
      <div className="mx-auto flex max-w-[1100px] flex-col gap-5">
        <Panel title="Thông tin gốc từ cảng (đã đóng băng)">
          <InfoGrid
            items={[
              { label: 'Nguyên liệu', value: c.materialName },
              { label: 'Mã lô NCC', value: c.lotCode, mono: true },
              { label: 'Nhà cung cấp', value: receipt.supplier },
              { label: 'Quy cách', value: c.packagingSpec },
              { label: 'NSX', value: formatDate(c.mfgDate) },
              { label: 'HSD', value: formatDate(c.expDate) },
            ]}
          />
        </Panel>
        {/* Tablet dọc (768px) không đủ chỗ cho cụm [−][số][+] ở nửa cột → xếp chồng 2 khối */}
        <div className="grid grid-cols-1 gap-5 min-[900px]:grid-cols-2">
          <Panel title="Dự kiến (từ cảng)">
            <p className="text-display tabular">{expected} <span className="text-h2 text-text-muted">bao</span></p>
            <p className="mt-1 text-body text-text-muted">≈ {formatWeight(expected * receipt.bagWeightG)}</p>
          </Panel>
          <Panel title="Thực tế (nhập)" className={cn(diff > 0 && 'border-warning', diff < 0 && 'border-danger')}>
            <div className="flex items-center gap-4">
              <Button variant="secondary" aria-label="Giảm 1 bao" onClick={() => setActual((a) => Math.max(0, a - 1))} icon={Minus} />
              <input
                aria-label="Số bao thực tế"
                inputMode="numeric"
                value={actual}
                onChange={(e) => setActual(Number(e.target.value.replace(/\D/g, '')) || 0)}
                className="h-20 w-32 rounded-md border-2 border-border-strong text-center text-display tabular outline-none focus-visible:outline-3 focus-visible:outline-primary-500"
              />
              <Button variant="secondary" aria-label="Tăng 1 bao" onClick={() => setActual((a) => a + 1)} icon={Plus} />
            </div>
            <p className={cn('mt-3 text-body font-semibold', diff === 0 ? 'text-success' : diff > 0 ? 'text-warning' : 'text-danger')}>
              {diff === 0 ? '✔ Khớp dữ liệu cảng' : `Chênh lệch ${diff > 0 ? '+' : ''}${diff} bao`}
            </p>
          </Panel>
        </div>
        {done && <Alert tone="success" title="Phiếu đã xử lý">Trạng thái: {receipt.status}</Alert>}
      </div>

      <ConfirmDialog open={confirmOpen} tone="confirm" title="Xác nhận nhập kho?" confirmLabel="Xác nhận nhập kho" loading={busy} onCancel={() => setConfirmOpen(false)} onConfirm={confirm}>
        Kiểm đếm {actual}/{expected} bao khớp. Hệ thống tạo <b>lô kho</b> mới ({c.materialName}) và chuyển Thủ kho 1 bóc tách, in tem.
      </ConfirmDialog>
      <ConfirmDialog
        open={reportOpen}
        tone="danger"
        title="Lập biên bản sai lệch"
        confirmLabel="Lập biên bản sai lệch"
        loading={busy}
        confirmDisabledReason={note.trim().length < 10 ? 'Mô tả sai lệch tối thiểu 10 ký tự' : photos < 1 ? 'Chụp ít nhất 1 ảnh hiện trạng' : undefined}
        onCancel={() => setReportOpen(false)}
        onConfirm={report}
      >
        <div className="flex flex-col gap-4">
          <p>
            Dự kiến <b>{expected}</b> bao · thực tế <b>{actual}</b> bao ({diff > 0 ? '+' : ''}{diff}).
          </p>
          <TextareaField label="Mô tả sai lệch" required minLength={10} value={note} onChange={(e) => setNote(e.target.value)} placeholder="VD: thiếu 1 bao, pallet số 3 rách màng co" />
          <div className="flex items-center gap-3">
            <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple hidden onChange={(e) => setPhotos((p) => p + (e.target.files?.length ?? 0))} />
            <Button variant="secondary" icon={Camera} onClick={() => fileRef.current?.click()}>
              Chụp ảnh kèm biên bản
            </Button>
            <span className="text-label text-text-muted">{photos} ảnh</span>
          </div>
        </div>
      </ConfirmDialog>
    </TabletScreen>
  );
}
