'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Camera,
  CircleCheck,
  CircleX,
  Keyboard,
  Monitor,
  Printer,
  ScanLine,
  Send,
  Tablet,
  TriangleAlert,
} from 'lucide-react';
import { ActionBar } from '@/components/layout/action-bar';
import { ExtraSections } from './extra-sections';
import { SAMPLE_QR, Section } from './section';
import { Alert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { LoadingRegion, Skeleton } from '@/components/feedback/skeleton';
import { EmptyState, ErrorState } from '@/components/feedback/state-panels';
import { SegmentedControl } from '@/components/forms/segmented-control';
import { PasswordField, TextField } from '@/components/forms/text-field';
import { Button, buttonClasses } from '@/components/shared/button';
import { DataModeBadge } from '@/components/shared/demo-badge';
import { BagStatusBadge, LotStatusBadge, QcTag } from '@/components/shared/status-badge';
import { AlertLevelLabel } from '@/components/tables/alert-level';
import { formatWeight } from '@/lib/weight';
import { BagStatus, LotStatus } from '@/types/inventory';

const DENSITIES = [
  { value: 'touch', label: 'Tablet', icon: Tablet },
  { value: 'compact', label: 'PC', icon: Monitor },
] as const;
type Density = (typeof DENSITIES)[number]['value'];

const COLOR_TOKENS: { group: string; tokens: string[] }[] = [
  { group: 'Thương hiệu', tokens: ['primary-50', 'primary-100', 'primary-500', 'primary-600', 'primary-700', 'primary-900'] },
  { group: 'Trung tính', tokens: ['bg', 'surface', 'surface-muted', 'border', 'border-strong', 'text', 'text-muted', 'disabled-bg', 'disabled-text'] },
  { group: 'Ngữ nghĩa', tokens: ['success', 'success-soft', 'danger', 'danger-soft', 'warning', 'warning-soft', 'info', 'info-soft'] },
];
const TAG_TOKENS = ['tag-vang', 'tag-xanh', 'tag-do', 'alert-red', 'alert-orange', 'alert-yellow'];

function Swatch({ cssVar, label }: { cssVar: string; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="size-10 shrink-0 rounded-md border border-border" style={{ background: `var(${cssVar})` }} />
      <code className="font-mono text-caption">{label}</code>
    </div>
  );
}

export default function ComponentsShowcase() {
  const [density, setDensity] = useState<Density>('touch');
  const [dialog, setDialog] = useState<null | 'danger' | 'confirm'>(null);
  const [retrying, setRetrying] = useState(false);
  const [qty, setQty] = useState('18900');

  const weighed = /^\d+$/.test(qty) ? Number(qty) : null;

  return (
    <div data-density={density} className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-30 flex h-topbar items-center gap-4 border-b border-border bg-surface px-6">
        <Link href="/login" className={buttonClasses('ghost', 'sm')}>
          <ArrowLeft aria-hidden className="size-5" />
          Quay lại
        </Link>
        <h1 className="flex-1 truncate text-h1">Thư viện thành phần</h1>
        <DataModeBadge mode="mock" />
        <SegmentedControl label="Mật độ hiển thị" hideLabel value={density} onValueChange={setDensity} options={DENSITIES} />
      </header>

      <main className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 py-6">
        <Alert tone="info" title="Trang dành cho đội phát triển">
          Mọi màu lấy từ <code className="font-mono">docs/design-system/tokens.css</code>. Chuyển Tablet/PC để xem kích thước chạm (56/64px) và kích thước PC (36/44px).
        </Alert>

        <Section id="s-colors" title="Màu (token)" note="Không hard-code mã màu trong component — chỉ dùng token.">
          <div className="grid grid-cols-1 gap-6 min-[900px]:grid-cols-3">
            {COLOR_TOKENS.map((g) => (
              <div key={g.group}>
                <p className="mb-3 text-label">{g.group}</p>
                <div className="flex flex-col gap-2">
                  {g.tokens.map((t) => (
                    <Swatch key={t} cssVar={`--color-${t}`} label={t} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 mb-3 text-label">Tem QC (chỉ dùng cho trạng thái QC) & thang cảnh báo dashboard</p>
          <div className="grid grid-cols-2 gap-2 min-[900px]:grid-cols-3">
            {TAG_TOKENS.map((t) => (
              <Swatch key={t} cssVar={`--${t}`} label={t} />
            ))}
          </div>
        </Section>

        <Section id="s-buttons" title="Nút — 6 loại" note="03-buttons §1. Primary = đi tiếp/lưu tạm; Confirm = chốt có hiệu lực nghiệp vụ, ghi audit.">
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="primary" icon={ScanLine}>Quét QR xác nhận</Button>
            <Button variant="confirm" icon={CircleCheck}>Xác nhận nhập kho</Button>
            <Button variant="danger" icon={CircleX}>QC Không đạt</Button>
            <Button variant="warning" icon={TriangleAlert}>Xin duyệt ngoại lệ</Button>
            <Button variant="secondary" icon={Keyboard}>Nhập tay</Button>
            <Button variant="ghost">Hủy</Button>
          </div>
          <p className="mt-6 mb-3 text-label">Kích thước sm / md / lg</p>
          <div className="flex flex-wrap items-end gap-4">
            <Button size="sm" variant="secondary">Xem</Button>
            <Button size="md" icon={Printer}>In tem</Button>
            <Button size="lg" variant="confirm" icon={CircleCheck}>Chốt phiên kiểm hàng</Button>
          </div>
          <p className="mt-6 mb-3 text-label">Trạng thái: loading (khóa bấm lần 2) · disabled (bắt buộc có lý do)</p>
          <div className="flex flex-wrap items-start gap-6">
            <Button loading icon={Send}>Gửi nhận dạng AI</Button>
            <div className="flex flex-col items-start gap-2">
              <Button variant="confirm" disabled disabledReason="Còn chênh lệch số bao: dự kiến 20, thực tế 19">
                Xác nhận nhập kho
              </Button>
              <p className="text-caption text-text-muted">Lý do khóa hiện ở Action Bar / tooltip (PC)</p>
            </div>
          </div>
        </Section>

        <Section id="s-actionbar" title="Thanh hành động (Action Bar)" note="Hủy/Quay lại cực trái · Danger/Warning phải-giữa (cách ≥ 24px) · 1 nút Primary/Confirm cực phải.">
          <div className="flex flex-col gap-4">
            <div className="overflow-hidden rounded-md border border-border">
              <p className="bg-surface-muted px-4 py-2 text-caption text-text">T2 — có chênh lệch: nút chốt bị khóa kèm lý do</p>
              <ActionBar
                sticky={false}
                left={<Button variant="ghost">Quay lại</Button>}
                danger={<Button variant="danger" icon={Camera}>Lập biên bản sai lệch</Button>}
                primary={
                  <Button variant="confirm" size="lg" disabled disabledReason="Còn chênh lệch 1 bao">
                    Xác nhận nhập kho
                  </Button>
                }
                hint="Còn chênh lệch 1 bao — chỉ lập được biên bản"
              />
            </div>
            <div className="overflow-hidden rounded-md border border-border">
              <p className="bg-surface-muted px-4 py-2 text-caption text-text">T6 — QC: Không đạt và Đạt cách nhau ≥ 48px, Không đạt luôn qua dialog</p>
              <ActionBar
                sticky={false}
                dangerGap="wide"
                left={<Button variant="ghost">Quay lại</Button>}
                danger={<Button variant="danger" icon={CircleX} onClick={() => setDialog('danger')}>QC Không đạt</Button>}
                primary={<Button variant="confirm" size="lg" icon={CircleCheck} onClick={() => setDialog('confirm')}>QC Đạt</Button>}
              />
            </div>
          </div>
        </Section>

        <Section id="s-badges" title="Trạng thái & Tem QC" note="01-colors §7 · luôn có icon + chữ.">
          <p className="mb-3 text-label">Bao</p>
          <div className="flex flex-wrap gap-2">
            {Object.values(BagStatus).map((s) => (
              <BagStatusBadge key={s} status={s} />
            ))}
          </div>
          <p className="mt-5 mb-3 text-label">Lô</p>
          <div className="flex flex-wrap gap-2">
            {Object.values(LotStatus).map((s) => (
              <LotStatusBadge key={s} status={s} />
            ))}
          </div>
          <p className="mt-5 mb-3 text-label">Tem QC (trang chi tiết lô)</p>
          <div className="flex flex-col items-start gap-3">
            <QcTag color="VANG" />
            <QcTag color="XANH" />
            <QcTag color="DO" />
          </div>
          <p className="mt-5 mb-3 text-label">Mức cảnh báo dashboard</p>
          <div className="grid grid-cols-1 gap-3 min-[900px]:grid-cols-3">
            <AlertLevelLabel level="red" reason="Quá hạn 5 ngày — đã khóa xuất" />
            <AlertLevelLabel level="orange" reason="Cận hạn — còn 72 ngày" />
            <AlertLevelLabel level="yellow" reason="Chờ Trưởng kho duyệt" />
          </div>
        </Section>

        <Section id="s-forms" title="Form" note="Nhãn luôn hiện phía trên · bắt buộc có * · lỗi dưới trường · cảnh báo OCR theo ngưỡng 0.85 / 0.70.">
          <div className="grid grid-cols-1 gap-5 min-[900px]:grid-cols-2">
            <TextField label="Mã lô" required defaultValue="LOT2026-0123" hint="Mã lô in trên tem bao bì nhà cung cấp" />
            <TextField label="Tên nguyên liệu" defaultValue="Paracetamol (Acetaminophen) BP" ocrConfidence={0.93} />
            <TextField label="Số bao" defaultValue="20" inputMode="numeric" ocrConfidence={0.78} />
            <TextField label="Ngày sản xuất (NSX)" defaultValue="15/09/2026" ocrConfidence={0.62} />
            <TextField label="Hạn dùng (HSD)" defaultValue="14/09/2025" error="HSD phải sau NSX (BR-RCV-05)" />
            <TextField label="Quy cách" defaultValue="25 kg/bao" locked />
            <PasswordField label="Mật khẩu" defaultValue="matkhau" />
          </div>
          <p className="mt-6 mb-3 text-label">Khối lượng: số nguyên gram, hiển thị thông minh qua formatWeight()</p>
          <div className="grid grid-cols-1 items-start gap-5 min-[900px]:grid-cols-2">
            <TextField
              label="Khối lượng cân (gram)"
              inputMode="numeric"
              value={qty}
              onChange={(e) => setQty(e.target.value.replace(/[^\d]/g, ''))}
              hint={weighed !== null ? `Hiển thị: ${formatWeight(weighed)}` : 'Nhập số nguyên gram'}
            />
            <ul className="flex flex-col gap-1 rounded-md bg-surface-muted p-4 font-mono">
              {[900, 1500, 19000, 18900, 500000].map((g) => (
                <li key={g} className="flex justify-between gap-4">
                  <span>{g} g</span>
                  <span className="font-semibold">→ {formatWeight(g)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="s-feedback" title="Thông báo, dialog" note="Banner có icon + chữ. Dialog: Hủy trái, hành động đúng màu bên phải; bấm ra ngoài không đóng.">
          <div className="flex flex-col gap-3">
            <Alert tone="success" title="Đã chốt lớp 1 — chờ Thủ kho xác nhận" />
            <Alert tone="info" title="Bao 05/20 đã xác nhận">Còn 15 bao chưa quét.</Alert>
            <Alert tone="warning" title="Bao 01 còn 6 kg — lấy hết, cần cân bù 13 kg từ bao kế tiếp">Cân gộp (Split-Bag) — BR-SPL-01.</Alert>
            <Alert tone="danger" title="Bao không thuộc lô này">Mã quét: LOT2026-0118-07/40-9C21AF</Alert>
          </div>
          <div className="mt-5 flex flex-wrap gap-4">
            <Button variant="danger" onClick={() => setDialog('danger')}>Mở dialog nguy hiểm</Button>
            <Button variant="confirm" onClick={() => setDialog('confirm')}>Mở dialog xác nhận</Button>
          </div>
        </Section>

        <Section id="s-states" title="Loading · Rỗng · Lỗi" note="07-components: skeleton ưu tiên; rỗng có hành động đề xuất; lỗi mạng có Thử lại.">
          <div className="grid grid-cols-1 gap-5 min-[900px]:grid-cols-3">
            <LoadingRegion label="Ví dụ đang tải">
              <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="mt-2 h-btn-md w-40" />
              </div>
            </LoadingRegion>
            <EmptyState title="Chưa có phiếu nhập" description="Phiếu sẽ xuất hiện khi Kiểm hàng cảng chốt lớp 1." />
            <ErrorState
              message="Không kết nối được máy chủ API."
              retrying={retrying}
              onRetry={() => {
                setRetrying(true);
                setTimeout(() => setRetrying(false), 1200);
              }}
            />
          </div>
        </Section>

        <Section id="s-qr" title="Mã QR bao (dữ liệu demo)" note="BR-QR-02: [LOT]-[SEQ]/[TOTAL]-[SHORT_HASH] — sinh bằng thuật toán HMAC của Backend.">
          <ul className="grid grid-cols-2 gap-2 font-mono min-[900px]:grid-cols-4">
            {SAMPLE_QR.slice(0, 8).map((q) => (
              <li key={q} className="rounded-sm border border-border px-3 py-2">
                {q}
              </li>
            ))}
          </ul>
        </Section>
        <ExtraSections />
      </main>

      <ConfirmDialog
        open={dialog === 'danger'}
        tone="danger"
        title="Xác nhận QC Không đạt"
        confirmLabel="QC Không đạt"
        onConfirm={() => setDialog(null)}
        onCancel={() => setDialog(null)}
      >
        Lô <strong className="font-mono">LOT2026-0123</strong> sẽ chuyển <strong>Tem Đỏ</strong> và bị khóa vĩnh viễn (BR-QC-03). Không hoàn tác được.
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === 'confirm'}
        tone="confirm"
        title="Xác nhận QC Đạt"
        confirmLabel="QC Đạt"
        onConfirm={() => setDialog(null)}
        onCancel={() => setDialog(null)}
      >
        Lô <strong className="font-mono">LOT2026-0123</strong> sẽ chuyển <strong>Tem Xanh</strong> và được phép xuất kho (BR-QC-02).
      </ConfirmDialog>
    </div>
  );
}
