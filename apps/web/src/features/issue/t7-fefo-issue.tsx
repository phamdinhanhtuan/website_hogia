'use client';

import { useRef, useState } from 'react';
import { CircleCheck, Clock, MapPin, OctagonAlert, PackageOpen, ScanLine, Send } from 'lucide-react';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { EmptyState } from '@/components/feedback/state-panels';
import { TextareaField } from '@/components/forms/textarea-field';
import { ActionBar } from '@/components/layout/action-bar';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { ScanSheet } from '@/components/scan/scan-sheet';
import { Button } from '@/components/shared/button';
import { BackAction, Panel } from '@/features/tablet/common';
import { useActor } from '@/features/demo/use-actor';
import { currentBatch } from '@/features/production/current-batch';
import { FEFO_VIOLATION_TEXT, fefoReason, isOverrideReasonValid, OVERRIDE_REASON_MIN_LENGTH, type FefoViolation } from '@/lib/business-rules';
import { cn } from '@/lib/cn';
import { errorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { bagSeqLabel } from '@/lib/qr';
import { notify, vibrate } from '@/lib/toast';
import { formatWeight } from '@/lib/weight';
import { demoIssue, fefoBagsFor, isMaterialIssued, isOverrideUsed, issuesFor, useDemoDb } from '@/mocks/demo-db';
import type { Bag } from '@/types/wms';

interface Violation {
  bag: Bag;
  expected: Bag | null;
  violation: FefoViolation;
}

/** T7 — Thủ kho xuất kho theo FEFO (WBS 3.5, BR-FEFO-01/02/03). */
export function T7FefoIssue() {
  const db = useDemoDb();
  const actor = useActor();
  const current = currentBatch(db);
  const [material, setMaterial] = useState<string | null>(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [violation, setViolation] = useState<Violation | null>(null);
  const [reasonOpen, setReasonOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const scanning = useRef(false);

  if (!current) {
    return (
      <TabletScreen title="Xuất kho theo FEFO" backHref="/tablet" actionBar={<ActionBar left={<BackAction label="Hủy" />} />}>
        <EmptyState icon={PackageOpen} title="Không có lệnh sản xuất cần xuất kho" />
      </TabletScreen>
    );
  }
  const { order, batch } = current;
  const ctxOf = (materialName: string) => ({ orderCode: order.code, batchNo: batch.no, materialName });
  const issued = (m: string) => isMaterialIssued(db, ctxOf(m));
  const selected = material ?? order.bom.find((b) => !issued(b.materialName))?.materialName ?? order.bom[0].materialName;
  const ctx = ctxOf(selected);
  // Bao đã xuất cho NL này không còn là gợi ý; NL cần nhiều bao thì gợi ý bao kế tiếp (BR-SPL-01)
  const candidates = fefoBagsFor(db, selected, ctx);
  const suggestion = candidates[0];
  const done = issued(selected);
  const issuedBags = issuesFor(db, ctx).map((i) => db.bags.find((b) => b.qr === i.bagQr)).filter((b): b is Bag => !!b);
  const override = db.overrides.find((o) => o.orderCode === order.code && o.batchNo === batch.no && o.materialName === selected);
  const overridePending = override?.status === 'PENDING';
  const overrideApproved = override?.status === 'APPROVED' && !isOverrideUsed(db, override.id) && !done;

  function reset(m: string) {
    setMaterial(m);
    setFeedback(null);
    setViolation(null);
  }

  async function onCode(raw: string) {
    // Chặn quét/Enter liên tiếp khi lần xác nhận trước chưa xong (tránh phiếu xuất trùng)
    if (scanning.current) return;
    const r = demoIssue.checkPick(db, ctx, raw);
    if (!r.bag) {
      vibrate('error');
      setFeedback({ ok: false, text: 'Mã QR không có trong hệ thống' });
      return;
    }
    if (r.wrongMaterial) {
      vibrate('error');
      setFeedback({ ok: false, text: `Bao ${r.bag.lotCode} không phải nguyên liệu ${selected}` });
      return;
    }
    if (r.alreadyIssued) {
      vibrate('error');
      setFeedback({ ok: false, text: `Bao ${bagSeqLabel(r.bag.seq, r.bag.total)} đã xuất cho lô này rồi` });
      return;
    }
    if (r.result.ok) {
      scanning.current = true;
      try {
        await demoIssue.confirmIssue({ ...ctx, bagQr: r.bag.qr }, actor);
        vibrate('ok');
        setFeedback({ ok: true, text: `✔ Bao ${bagSeqLabel(r.bag.seq, r.bag.total)} đúng thứ tự — đã xác nhận xuất` });
        setViolation(null);
        setScanOpen(false);
        notify.success('Đã xác nhận xuất bao', `${r.bag.lotCode} · ${bagSeqLabel(r.bag.seq, r.bag.total)}`);
      } catch (e) {
        setFeedback({ ok: false, text: errorMessage(e) });
      } finally {
        scanning.current = false;
      }
      return;
    }
    vibrate('error');
    const expected = r.result.expected ? db.bags.find((b) => b.id === r.result.expected!.id) ?? null : null;
    setViolation({ bag: r.bag, expected, violation: r.result.violation });
    setFeedback({
      ok: false,
      text: `${FEFO_VIOLATION_TEXT[r.result.violation]}. ${expected ? `Bao đúng: ${expected.lotCode} · ${bagSeqLabel(expected.seq, expected.total)}` : ''}`,
    });
    setScanOpen(false);
  }

  async function sendOverride() {
    if (!violation) return;
    setBusy(true);
    try {
      await demoIssue.requestOverride({ ...ctx, bagQr: violation.bag.qr, reason }, actor);
      notify.info('Đã gửi xin duyệt ngoại lệ', 'Trưởng kho nhận thông báo ngay (realtime)');
      setFeedback(null);
      setReasonOpen(false);
      setReason('');
    } catch (e) {
      notify.error('Không gửi được', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function issueWithOverride() {
    if (!override) return;
    setBusy(true);
    try {
      await demoIssue.confirmIssue({ ...ctx, bagQr: override.pickedBagQr, overrideId: override.id }, actor);
      notify.success('Đã xuất bao theo ngoại lệ được duyệt', override.pickedBagQr);
      setViolation(null);
      setFeedback(null);
    } catch (e) {
      notify.error('Không xuất được', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // BR-FEFO-03: chỉ bao sai THỨ TỰ mới xin ngoại lệ; bao chờ QC / hỏng / hết hạn thì không (BR-FEFO-02)
  const canRequest = !!violation && violation.violation !== 'NOT_ISSUABLE' && !overridePending && !overrideApproved && !done;
  const requestBlock = canRequest
    ? undefined
    : violation?.violation === 'NOT_ISSUABLE'
      ? 'Bao không được phép xuất — không xin ngoại lệ được'
      : 'Chỉ dùng khi bao quét sai thứ tự FEFO';
  return (
    <TabletScreen
      title="Xuất kho theo FEFO"
      backHref="/tablet"
      actionBar={
        <ActionBar
          left={<BackAction label="Hủy" />}
          hint={done ? 'Nguyên liệu này đã xuất đủ cho lô' : overridePending ? 'Đang chờ Trưởng kho duyệt ngoại lệ' : undefined}
          danger={
            <Button variant="warning" disabled={!canRequest} disabledReason={requestBlock} onClick={() => setReasonOpen(true)}>
              Xin duyệt ngoại lệ
            </Button>
          }
          primary={
            overrideApproved ? (
              <Button size="lg" variant="confirm" loading={busy} onClick={issueWithOverride}>
                Xác nhận xuất bao ngoại lệ
              </Button>
            ) : (
              <Button size="lg" variant="primary" icon={ScanLine} disabled={done || !suggestion} disabledReason={done ? 'Đã xuất' : !suggestion ? 'Không còn bao xuất được' : undefined} onClick={() => { setFeedback(null); setScanOpen(true); }}>
                Quét QR xác nhận
              </Button>
            )
          }
        />
      }
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-5">
        <p className="text-body text-text-muted">
          Lệnh <b className="text-text">{order.code}</b> · {order.productName} · Lô pha chế <b className="text-text tabular">{batch.no}/{order.batchCount}</b>
        </p>
        <div role="group" aria-label="Chọn nguyên liệu" className="grid grid-cols-4 gap-3">
          {order.bom.map((b) => {
            const isIssued = issued(b.materialName);
            const active = b.materialName === selected;
            return (
              <button
                key={b.materialName}
                type="button"
                aria-pressed={active}
                onClick={() => reset(b.materialName)}
                className={cn('flex min-h-touch flex-col items-start rounded-md border-2 px-4 py-3 text-left', active ? 'border-primary-600 bg-primary-50' : 'border-border bg-surface')}
              >
                <span className="text-label">{b.materialName}</span>
                <span className={cn('text-caption', isIssued ? 'text-success' : active ? 'text-text' : 'text-text-muted')}>{isIssued ? '✔ Đã xuất' : `Định mức ${formatWeight(b.standardG)}`}</span>
              </button>
            );
          })}
        </div>
        {!done && issuedBags.length > 0 && (
          <Alert tone="info" title={`Đã xuất ${issuedBags.length} bao, chưa đủ định mức ${formatWeight(order.bom.find((b) => b.materialName === selected)?.standardG ?? 0)}`}>
            {issuedBags.map((b) => `${b.lotCode} · ${bagSeqLabel(b.seq, b.total)} (còn ${formatWeight(b.remainingG)})`).join('; ')} — quét bao kế tiếp để cân bù (BR-SPL-01).
          </Alert>
        )}

        {done ? (
          <Alert tone="success" title={`${selected}: đã xuất cho lô ${batch.no}/${order.batchCount}`}>Chọn nguyên liệu khác hoặc chuyển sang cân pha chế.</Alert>
        ) : suggestion ? (
          <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-5">
            <Panel title="Bao cần lấy (gợi ý FEFO)">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-display">{suggestion.lotCode.replace('LOT2026-', 'LOT-')}-{bagSeqLabel(suggestion.seq, suggestion.total)}</p>
                  <p className="mt-1 font-mono text-caption text-text-muted">{suggestion.qr}</p>
                </div>
                <span className="rounded-full bg-primary-50 px-4 py-1.5 text-label text-primary-700">{fefoReason({ ...suggestion, seqNo: suggestion.seq, remainingWeightG: suggestion.remainingG })}</span>
              </div>
              <dl className="mt-5 grid grid-cols-3 gap-4 text-body">
                <div><dt className="text-caption text-text-muted">HSD</dt><dd className="font-semibold">{formatDate(suggestion.expDate)}</dd></div>
                <div><dt className="text-caption text-text-muted">Còn lại</dt><dd className="font-semibold tabular">{formatWeight(suggestion.remainingG)}</dd></div>
                <div><dt className="flex items-center gap-1 text-caption text-text-muted"><MapPin aria-hidden className="size-4" />Vị trí</dt><dd className="font-semibold">{suggestion.location}</dd></div>
              </dl>
            </Panel>
            <Panel title="Tiếp theo theo FEFO">
              <ol className="flex flex-col gap-2">
                {candidates.slice(1, 4).map((b) => (
                  <li key={b.id} className="flex justify-between rounded-sm border border-border px-3 py-2 text-body">
                    <span className="font-mono">{b.lotCode.slice(-4)} · {bagSeqLabel(b.seq, b.total)}</span>
                    <span className="text-caption text-text-muted">HSD {formatDate(b.expDate)}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-caption text-text-muted">Thứ tự: (1) bao dùng dở → (2) HSD gần nhất → (3) số bao nhỏ nhất. Bỏ qua bao hỏng, chờ QC, hết hạn.</p>
            </Panel>
          </div>
        ) : (
          <EmptyState icon={PackageOpen} title={`Không còn bao ${selected} xuất được`} description="Tất cả bao đang chờ QC, hết hạn hoặc đã dùng hết." />
        )}

        <div aria-live="assertive">
          {feedback && !(overrideApproved && !feedback.ok) && (
            <p role={feedback.ok ? 'status' : 'alert'} className={cn('flex items-center gap-3 rounded-md px-5 py-4 text-body font-semibold', feedback.ok ? 'bg-success text-text-inverse' : 'bg-danger text-text-inverse')}>
              {feedback.ok ? <CircleCheck aria-hidden className="size-7 shrink-0" /> : <OctagonAlert aria-hidden className="size-7 shrink-0" />}
              {feedback.text}
            </p>
          )}
        </div>
        {override && !done && !(override.status === 'APPROVED' && isOverrideUsed(db, override.id)) && (
          <Alert
            tone={override.status === 'PENDING' ? 'warning' : override.status === 'APPROVED' ? 'success' : 'danger'}
            title={override.status === 'PENDING' ? 'Đang chờ Trưởng kho duyệt ngoại lệ' : override.status === 'APPROVED' ? 'Trưởng kho đã duyệt ngoại lệ' : 'Trưởng kho từ chối ngoại lệ — lấy đúng bao gợi ý'}
          >
            <span className="flex items-center gap-2">
              {override.status === 'PENDING' && <Clock aria-hidden className="size-4" />}
              Bao xin lấy: <span className="font-mono">{override.pickedBagQr}</span>
              {override.decisionNote && <> · Ghi chú: {override.decisionNote}</>}
            </span>
          </Alert>
        )}
      </div>

      <ScanSheet
        open={scanOpen}
        onOpenChange={setScanOpen}
        title={`Quét bao ${selected}`}
        description={suggestion ? `Bao cần lấy: ${suggestion.lotCode} · ${bagSeqLabel(suggestion.seq, suggestion.total)}` : undefined}
        manualHint={suggestion ? `VD bao gợi ý: ${suggestion.qr}` : undefined}
        onCode={onCode}
        feedback={feedback && !feedback.ok ? <Alert tone="danger" title="Không đúng">{feedback.text}</Alert> : undefined}
      />
      <ConfirmDialog
        open={reasonOpen}
        tone="warning"
        title="Xin duyệt ngoại lệ"
        confirmLabel="Gửi xin duyệt"
        loading={busy}
        confirmDisabledReason={isOverrideReasonValid(reason) ? undefined : `Lý do tối thiểu ${OVERRIDE_REASON_MIN_LENGTH} ký tự`}
        onCancel={() => setReasonOpen(false)}
        onConfirm={sendOverride}
      >
        {violation && (
          <div className="flex flex-col gap-4">
            <p>
              Bao quét: <b className="font-mono">{bagSeqLabel(violation.bag.seq, violation.bag.total)}</b> · Bao đúng: <b className="font-mono">{violation.expected ? bagSeqLabel(violation.expected.seq, violation.expected.total) : '—'}</b> — {FEFO_VIOLATION_TEXT[violation.violation]}.
            </p>
            <TextareaField label="Lý do" required minLength={OVERRIDE_REASON_MIN_LENGTH} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="VD: Bao 16/40 bị kẹt dưới pallet, không lấy ra được an toàn" />
            <p className="flex items-center gap-2 text-caption text-text-muted"><Send aria-hidden className="size-4" />Gửi realtime tới Trưởng kho (BR-FEFO-03)</p>
          </div>
        )}
      </ConfirmDialog>
    </TabletScreen>
  );
}
