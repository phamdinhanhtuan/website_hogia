'use client';

import { useMemo, useRef, useState } from 'react';
import { Camera, CircleCheck, FileImage, ImagePlus, Keyboard, Lock, QrCode as QrIcon, ScanText, Trash2 } from 'lucide-react';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { EmptyState } from '@/components/feedback/state-panels';
import { TextField } from '@/components/forms/text-field';
import { ActionBar } from '@/components/layout/action-bar';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { ScanSheet } from '@/components/scan/scan-sheet';
import { Button } from '@/components/shared/button';
import { BackAction, ListCard, Panel, Steps } from '@/features/tablet/common';
import { useActor } from '@/features/demo/use-actor';
import { BAG_COUNT_PATTERN, bagWeightFromSpec, validateMfgExp } from '@/lib/business-rules';
import { errorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/format';
import { compressImage, formatBytes } from '@/lib/image';
import { notify } from '@/lib/toast';
import { cn } from '@/lib/cn';
import { DEMO_TODAY, demoReceiving, previewUrlOf, useDemoDb } from '@/mocks/demo-db';
import { ReceiptStatus, type DocImageKind, type OcrField, type Receipt } from '@/types/wms';

const KINDS: { kind: DocImageKind; label: string }[] = [
  { kind: 'VAN_DON', label: 'Vận đơn' },
  { kind: 'PACKING_LIST', label: 'Packing List' },
  { kind: 'TEM_BAO_BI', label: 'Tem bao bì' },
  { kind: 'HIEN_TRANG', label: 'Hiện trạng' },
];
const kindLabel = (k: DocImageKind) => KINDS.find((x) => x.kind === k)!.label;

const FIELDS: { key: OcrField; label: string; type?: string; mono?: boolean }[] = [
  { key: 'lotCode', label: 'Mã lô (NCC)', mono: true },
  { key: 'materialName', label: 'Tên nguyên liệu' },
  { key: 'bagCount', label: 'Số bao' },
  { key: 'packagingSpec', label: 'Quy cách đóng gói' },
  { key: 'mfgDate', label: 'Ngày sản xuất (NSX)', type: 'date' },
  { key: 'expDate', label: 'Hạn sử dụng (HSD)', type: 'date' },
];

const EMPTY: Record<OcrField, string> = { lotCode: '', materialName: '', bagCount: '', packagingSpec: '', mfgDate: '', expDate: '' };

/** T1 — Người kiểm hàng cảng: phiên kiểm tra (WBS 2.1–2.4, BR-RCV-01…06). */
export function T1PortCheck() {
  const db = useDemoDb();
  const [code, setCode] = useState<string | null>(null);
  const receipt = db.receipts.find((r) => r.code === code);
  if (receipt) return <ReceiptSession key={receipt.code} receipt={receipt} onBack={() => setCode(null)} />;

  const open = db.receipts.filter((r) => r.status === ReceiptStatus.DRAFT);
  const done = db.receipts.filter((r) => r.status === ReceiptStatus.PORT_CONFIRMED).slice(0, 5);
  return (
    <TabletScreen title="Kiểm hàng tại cảng" backHref="/tablet" actionBar={<ActionBar left={<BackAction />} />}>
      <div className="mx-auto flex max-w-[1100px] flex-col gap-6">
        <section>
          <h2 className="mb-3 text-h2">Phiên đang kiểm ({open.length})</h2>
          {open.length === 0 ? (
            <EmptyState icon={ScanText} title="Không có phiên kiểm hàng đang mở" description="Phiên mới được tạo khi có container về cảng." />
          ) : (
            <ul className="flex flex-col gap-3">
              {open.map((r) => (
                <ListCard
                  key={r.code}
                  tone="info"
                  title={`${r.code} · Container ${r.container}`}
                  meta={`${r.port} · ${r.supplier} · đã chụp ${r.images.length} ảnh`}
                  action={
                    <Button size="sm" variant="primary" onClick={() => setCode(r.code)}>
                      {r.images.length ? 'Tiếp tục' : 'Bắt đầu'}
                    </Button>
                  }
                />
              ))}
            </ul>
          )}
        </section>
        {done.length > 0 && (
          <section>
            <h2 className="mb-3 text-h2">Đã chốt lớp 1 — chờ Thủ kho</h2>
            <ul className="flex flex-col gap-3">
              {done.map((r) => (
                <ListCard key={r.code} tone="success" title={`${r.code} · ${r.confirmed?.materialName}`} meta={`Chốt lúc ${formatDateTime(r.portConfirmedAt!)} · ${r.confirmed?.bagCount} bao`} onClick={() => setCode(r.code)} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </TabletScreen>
  );
}

function ReceiptSession({ receipt, onBack }: { receipt: Receipt; onBack: () => void }) {
  const frozen = receipt.status !== ReceiptStatus.DRAFT;
  const [step, setStep] = useState(frozen || receipt.ocr || receipt.confirmed ? 1 : 0);
  return step === 0 ? (
    <CaptureStep receipt={receipt} onBack={onBack} onNext={() => setStep(1)} />
  ) : (
    <ReconcileStep receipt={receipt} onBack={frozen ? onBack : () => setStep(0)} />
  );
}

function CaptureStep({ receipt, onBack, onNext }: { receipt: Receipt; onBack: () => void; onNext: () => void }) {
  const actor = useActor();
  const fileRef = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<DocImageKind>('VAN_DON');
  const [busy, setBusy] = useState(false);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        const { blob, width, height } = await compressImage(file);
        const id = `${receipt.code}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
        await demoReceiving.addImage(receipt.code, { id, kind, fileName: file.name, sizeBytes: blob.size, width, height, previewUrl: URL.createObjectURL(blob) }, actor);
      }
      notify.success(`Đã thêm ảnh ${kindLabel(kind)}`, 'Đã nén ≤ 1920px, JPEG 0.8');
    } catch (e) {
      notify.error('Không thêm được ảnh', errorMessage(e));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function runOcr() {
    setOcrBusy(true);
    try {
      await demoReceiving.runOcr(receipt.code, actor);
      notify.info('AI đã nhận dạng xong', 'Kiểm tra các trường được đánh dấu vàng/đỏ');
      onNext();
    } catch (e) {
      notify.error('Nhận dạng AI thất bại', errorMessage(e));
    } finally {
      setOcrBusy(false);
    }
  }

  return (
    <TabletScreen
      title={`Phiên ${receipt.code}`}
      actionBar={
        <ActionBar
          left={
            <>
              <BackAction label="Hủy" onClick={onBack} />
              <Button variant="secondary" icon={ImagePlus} onClick={() => fileRef.current?.click()} loading={busy}>
                Chụp thêm ảnh
              </Button>
            </>
          }
          primary={
            <Button size="lg" variant="primary" icon={ScanText} loading={ocrBusy} onClick={runOcr} disabledReason={receipt.images.length ? undefined : 'Cần ít nhất 1 ảnh chứng từ'} disabled={!receipt.images.length}>
              Gửi nhận dạng AI
            </Button>
          }
          hint={receipt.images.length ? undefined : 'Chụp ít nhất 1 ảnh chứng từ để gửi nhận dạng'}
        />
      }
    >
      <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple hidden onChange={(e) => onFiles(e.target.files)} />
      <div className="mx-auto flex max-w-[1100px] flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Steps steps={['Chụp chứng từ', 'Đối soát OCR', 'Chốt phiên']} current={0} />
          <p className="text-caption text-text-muted">Container {receipt.container} · {receipt.port} · {receipt.supplier}</p>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-5">
          <Panel title={`Ảnh đã chụp (${receipt.images.length})`}>
            {receipt.images.length === 0 ? (
              <EmptyState icon={FileImage} title="Chưa có ảnh" description="Chọn loại chứng từ rồi bấm nút chụp." />
            ) : (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3">
                {receipt.images.map((img) => {
                  const url = previewUrlOf(img.id);
                  return (
                    <li key={img.id} className="relative overflow-hidden rounded-md border border-border bg-surface-muted">
                      {url ? (
                        // eslint-disable-next-line @next/next/no-img-element -- ảnh blob cục bộ vừa chụp
                        <img src={url} alt={`${kindLabel(img.kind)} ${img.fileName}`} className="h-[120px] w-full object-cover" />
                      ) : (
                        <div className="grid h-[120px] place-items-center text-text-muted">
                          <FileImage aria-hidden className="size-10" />
                        </div>
                      )}
                      <button
                        type="button"
                        aria-label={`Bỏ ảnh ${kindLabel(img.kind)}`}
                        onClick={() => setConfirmDelete(img.id)}
                        className="absolute top-1 right-1 grid min-h-touch min-w-touch place-items-center rounded-full bg-surface/90 text-danger shadow-card"
                      >
                        <Trash2 aria-hidden className="size-5" />
                      </button>
                      <p className="border-t border-border bg-surface px-2 py-1.5 text-caption">
                        <b>{kindLabel(img.kind)}</b> · {formatBytes(img.sizeBytes)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
          <Panel title="Chụp ảnh">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-label">Loại chứng từ</legend>
              {KINDS.map((k) => {
                const n = receipt.images.filter((i) => i.kind === k.kind).length;
                return (
                  <label key={k.kind} className={cn('flex min-h-touch cursor-pointer items-center justify-between rounded-md border-2 px-4', kind === k.kind ? 'border-primary-600 bg-primary-50' : 'border-border')}>
                    <span className="flex items-center gap-3">
                      <input type="radio" name="kind" className="size-5 accent-primary-600" checked={kind === k.kind} onChange={() => setKind(k.kind)} />
                      <span className="text-body">{k.label}</span>
                    </span>
                    {n > 0 && <span className="flex items-center gap-1 text-label text-success"><CircleCheck aria-hidden className="size-4" />{n}</span>}
                  </label>
                );
              })}
            </fieldset>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                aria-label={`Chụp ảnh ${kindLabel(kind)}`}
                disabled={busy}
                onClick={() => fileRef.current?.click()}
                className="grid size-20 place-items-center rounded-full border-4 border-primary-100 bg-primary-600 text-text-inverse shadow-card enabled:active:scale-95 disabled:bg-disabled-bg"
              >
                <Camera aria-hidden className="size-9" />
              </button>
            </div>
          </Panel>
        </div>
      </div>
      <ConfirmDialog
        open={!!confirmDelete}
        tone="warning"
        title="Bỏ ảnh này khỏi phiên?"
        confirmLabel="Bỏ ảnh"
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          const id = confirmDelete!;
          setConfirmDelete(null);
          try {
            await demoReceiving.removeImage(receipt.code, id, actor);
          } catch (e) {
            notify.error('Không bỏ được ảnh', errorMessage(e));
          }
        }}
      >
        Ảnh chưa chốt phiên nên có thể chụp lại. Hệ thống vẫn lưu vết thao tác (audit).
      </ConfirmDialog>
    </TabletScreen>
  );
}

function ReconcileStep({ receipt, onBack }: { receipt: Receipt; onBack: () => void }) {
  const actor = useActor();
  const frozen = receipt.status !== ReceiptStatus.DRAFT;
  const initial = useMemo<Record<OcrField, string>>(
    () => receipt.confirmed ?? (receipt.ocr ? (Object.fromEntries(Object.entries(receipt.ocr).map(([k, v]) => [k, v.value])) as Record<OcrField, string>) : EMPTY),
    [receipt.confirmed, receipt.ocr],
  );
  const [values, setValues] = useState(initial);
  const [manual, setManual] = useState(!receipt.ocr);
  const [touched, setTouched] = useState<Set<OcrField>>(new Set());
  const [saving, setSaving] = useState<'draft' | 'confirm' | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const dateErr = validateMfgExp(values.mfgDate, values.expDate, DEMO_TODAY);
  const missing = FIELDS.filter((f) => !values[f.key].trim()).map((f) => f.label);
  const bagInvalid = values.bagCount !== '' && !BAG_COUNT_PATTERN.test(values.bagCount.trim());
  // Khối lượng/bao đọc từ quy cách và đóng băng khi chốt (BR-RCV-06) — phải đọc được
  const specInvalid = values.packagingSpec.trim() !== '' && bagWeightFromSpec(values.packagingSpec) === null;
  const blockReason = missing.length
    ? `Còn thiếu: ${missing.join(', ')}`
    : bagInvalid
      ? 'Số bao phải là số nguyên dương'
      : specInvalid
        ? 'Quy cách phải có dạng "25 kg/bao"'
        : dateErr.mfg || dateErr.exp
          ? 'NSX/HSD không hợp lệ (BR-RCV-05)'
          : undefined;

  const set = (k: OcrField, v: string) => {
    setValues((s) => ({ ...s, [k]: v }));
    setTouched((t) => new Set(t).add(k));
  };

  async function save(kind: 'draft' | 'confirm') {
    setSaving(kind);
    try {
      if (kind === 'draft') {
        await demoReceiving.saveDraft(receipt.code, values, actor);
        notify.success('Đã lưu nháp');
      } else {
        await demoReceiving.portConfirm(receipt.code, values, actor);
        notify.success('Đã chốt lớp 1', 'Thông tin gốc đã đóng băng — chờ Thủ kho xác nhận');
      }
    } catch (e) {
      notify.error('Không lưu được', errorMessage(e));
    } finally {
      setSaving(null);
      setConfirmOpen(false);
    }
  }

  return (
    <TabletScreen
      title={`Phiên ${receipt.code}`}
      actionBar={
        <ActionBar
          left={
            <>
              <BackAction onClick={onBack} />
              {!frozen && (
                <Button
                  variant="secondary"
                  icon={Keyboard}
                  onClick={() => {
                    setManual(true);
                    setValues(EMPTY);
                    setTouched(new Set());
                  }}
                >
                  Nhập tay
                </Button>
              )}
            </>
          }
          hint={!frozen && blockReason ? blockReason : undefined}
          primary={
            !frozen && (
              <div className="flex items-center gap-[var(--gap-buttons)]">
                <Button variant="primary" loading={saving === 'draft'} onClick={() => save('draft')}>
                  Lưu nháp
                </Button>
                <Button size="lg" variant="confirm" icon={Lock} disabled={!!blockReason} disabledReason={blockReason} onClick={() => setConfirmOpen(true)}>
                  Chốt phiên kiểm hàng
                </Button>
              </div>
            )
          }
        />
      }
    >
      <div className="mx-auto flex max-w-[1100px] flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Steps steps={['Chụp chứng từ', 'Đối soát OCR', 'Chốt phiên']} current={frozen ? 3 : 1} />
          <p className="text-caption text-text-muted">{receipt.images.length} ảnh · Container {receipt.container}</p>
        </div>
        {frozen ? (
          <Alert tone="success" title="Đã chốt lớp 1 — chờ Thủ kho xác nhận">
            {receipt.portConfirmedBy} chốt lúc {formatDateTime(receipt.portConfirmedAt!)}. Thông tin gốc đã đóng băng, chỉ xem (BR-RCV-06).
          </Alert>
        ) : manual ? (
          <Alert tone="info" title="Nhập tay">Nhập theo chứng từ gốc. Có thể quét QR nhà cung cấp cho mã lô nếu bao bì có QR.</Alert>
        ) : (
          <Alert tone="warning" title="Kết quả nhận dạng AI — dữ liệu mẫu (DEMO)">
            Trường viền vàng/đỏ có độ tin cậy &lt; 85% (BR-RCV-03): đối chiếu với ảnh chứng từ rồi sửa nếu sai.
          </Alert>
        )}
        <Panel>
          <div className="grid grid-cols-2 gap-x-6 gap-y-5">
            {FIELDS.map((f) => (
              <TextField
                key={f.key}
                label={f.label}
                type={f.type ?? 'text'}
                required
                locked={frozen}
                inputMode={f.key === 'bagCount' ? 'numeric' : undefined}
                value={values[f.key]}
                onChange={(e) => set(f.key, e.target.value)}
                ocrConfidence={!frozen && !manual && !touched.has(f.key) ? receipt.ocr?.[f.key]?.confidence : undefined}
                error={
                  f.key === 'mfgDate' && values.mfgDate
                    ? dateErr.mfg
                    : f.key === 'expDate' && values.expDate
                      ? dateErr.exp
                      : f.key === 'bagCount' && bagInvalid
                        ? 'Số bao phải là số nguyên dương'
                        : f.key === 'packagingSpec' && specInvalid
                          ? 'Ghi khối lượng mỗi bao, VD "25 kg/bao"'
                          : undefined
                }
                inputClassName={f.mono ? 'font-mono' : undefined}
                endAdornment={
                  f.key === 'lotCode' && !frozen ? (
                    <Button type="button" size="sm" variant="secondary" icon={QrIcon} onClick={() => setQrOpen(true)}>
                      Quét QR NCC
                    </Button>
                  ) : undefined
                }
              />
            ))}
          </div>
        </Panel>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        tone="confirm"
        title="Chốt phiên kiểm hàng?"
        confirmLabel="Chốt phiên kiểm hàng"
        loading={saving === 'confirm'}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => save('confirm')}
      >
        Sau khi chốt, thông tin gốc của {receipt.code} ({values.materialName}, {values.bagCount} bao) bị <b>đóng băng</b> và chuyển Thủ kho kiểm đếm lớp 2.
      </ConfirmDialog>
      <ScanSheet
        open={qrOpen}
        onOpenChange={setQrOpen}
        title="Quét QR nhà cung cấp"
        description="BR-RCV-04 — nội dung QR của NCC điền vào ô Mã lô; định dạng QR từng NCC chờ BA cung cấp"
        manualHint="Nhập mã lô in trên bao bì NCC"
        onCode={(c) => {
          set('lotCode', c);
          setQrOpen(false);
          notify.success('Đã điền mã lô từ QR NCC', c);
        }}
      />
    </TabletScreen>
  );
}
