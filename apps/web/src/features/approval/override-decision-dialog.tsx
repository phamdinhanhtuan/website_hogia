'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { TextareaField } from '@/components/forms/textarea-field';
import { Button } from '@/components/shared/button';
import { useActor } from '@/features/demo/use-actor';
import { FEFO_VIOLATION_TEXT, type FefoViolation } from '@/lib/business-rules';
import { errorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/format';
import { notify } from '@/lib/toast';
import { demoIssue } from '@/mocks/demo-db';
import type { OverrideRequest } from '@/types/wms';

/**
 * Duyệt / Từ chối ngoại lệ xuất kho (T5 + P3). Footer theo 04 §2.2:
 *   [Hủy (Ghost)] ……… [Từ chối (Danger)] [Duyệt (Confirm)] — Từ chối trái, Duyệt phải.
 * Ghi chú tùy chọn. Bấm ra ngoài không đóng; Esc không đóng (dialog có hành động nguy hiểm).
 * Nơi dùng đặt `key` theo id yêu cầu → đổi yêu cầu là dựng lại, ghi chú không dính sang yêu cầu khác.
 */
export function OverrideDecisionDialog({ request, onClose }: { request: OverrideRequest | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const actor = useActor();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<'approve' | 'reject' | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (request && !el.open) el.showModal();
    if (!request && el.open) el.close();
  }, [request]);

  async function decide(approve: boolean) {
    if (!request) return;
    setBusy(approve ? 'approve' : 'reject');
    try {
      await demoIssue.decideOverride(request.id, approve, note, actor);
      (approve ? notify.success : notify.info)(approve ? 'Đã duyệt ngoại lệ' : 'Đã từ chối ngoại lệ', `${request.lotCode} · ${request.materialName}`);
      setNote('');
      onClose();
    } catch (e) {
      notify.error('Không xử lý được', errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => e.preventDefault()}
      // Trình duyệt vẫn đóng dialog ở lần Esc thứ 2 (CloseWatcher) → đồng bộ lại state của nơi gọi
      onClose={() => request && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-[600px] rounded-lg bg-surface p-0 text-text shadow-dialog backdrop:bg-text/50">
      {request && (
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-start gap-3">
            <TriangleAlert aria-hidden className="mt-0.5 size-7 shrink-0 text-warning" />
            <div>
              <h2 id={titleId} className="text-h2">Xin duyệt ngoại lệ xuất kho — {request.lotCode}</h2>
              <p className="text-caption text-text-muted">
                {request.requestedBy} · {formatDateTime(request.requestedAt)} · {request.orderCode} · lô pha chế {request.batchNo}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded-md bg-surface-muted p-4 text-body">
            <div><dt className="text-caption text-text">Bao muốn lấy</dt><dd className="font-mono font-semibold">{request.pickedBagQr}</dd></div>
            <div><dt className="text-caption text-text">Bao đúng thứ tự</dt><dd className="font-mono font-semibold">{request.expectedBagQr}</dd></div>
            <div className="col-span-2"><dt className="text-caption text-text">Vi phạm</dt><dd>{FEFO_VIOLATION_TEXT[request.violation as FefoViolation] ?? request.violation}</dd></div>
            <div className="col-span-2"><dt className="text-caption text-text">Lý do</dt><dd className="font-semibold">{request.reason}</dd></div>
          </dl>
          <TextareaField label="Ghi chú (tùy chọn)" value={note} onChange={(e) => setNote(e.target.value)} className="[&_textarea]:min-h-20" />
          <div className="mt-2 flex items-center gap-[var(--gap-buttons)]">
            <Button variant="ghost" onClick={onClose} disabled={!!busy}>
              Hủy
            </Button>
            <div className="flex-1" />
            <div className="flex items-center gap-6">
              <Button variant="danger" loading={busy === 'reject'} disabled={!!busy} onClick={() => decide(false)}>
                Từ chối
              </Button>
              <Button variant="confirm" loading={busy === 'approve'} disabled={!!busy} onClick={() => decide(true)}>
                Duyệt
              </Button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
