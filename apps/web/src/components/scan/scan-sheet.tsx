'use client';

import { useState } from 'react';
import { Check, Keyboard, X } from 'lucide-react';
import { TextField } from '@/components/forms/text-field';
import { Button } from '@/components/shared/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { QrScanner } from './qr-scanner';

/**
 * Màn quét QR toàn màn hình (04-button-placement §1.4) dựng trên shadcn/ui Sheet:
 *   trên: [✕ Hủy] trái  — đổi camera ở góc trên phải khung quét
 *   dưới: [Nhập tay] trái — [Xong ▶] phải
 * `onCode` trả về mã quét/nhập; màn gọi tự quyết định đúng/sai và hiển thị phản hồi.
 */
export function ScanSheet({
  open,
  onOpenChange,
  title,
  description,
  onCode,
  feedback,
  manualHint,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  onCode: (code: string) => void;
  /** Phản hồi sau lần quét gần nhất (✔ xanh / banner đỏ) — do màn gọi dựng */
  feedback?: React.ReactNode;
  manualHint?: string;
}) {
  const [manual, setManual] = useState(false);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | undefined>();
  // Màn gọi tự đóng sheet (VD quét đúng) → lần mở sau bắt đầu lại ở chế độ camera, ô nhập trống
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (!open) {
      setManual(false);
      setCode('');
      setCodeError(undefined);
    }
  }
  const close = () => onOpenChange(false);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showCloseButton={false} className="h-[100dvh] gap-0 border-0 bg-surface p-0" data-density="touch">
        <div className="flex h-[var(--topbar-h)] items-center gap-4 border-b border-border px-6">
          <Button variant="ghost" icon={X} onClick={close}>
            Hủy
          </Button>
          <div className="min-w-0 flex-1">
            <SheetTitle className="truncate text-h2">{title}</SheetTitle>
            <SheetDescription className="text-caption text-text-muted">{description ?? 'Quét mã QR trên tem bao'}</SheetDescription>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col items-center gap-4 overflow-auto p-6">
          <div className="w-full max-w-[640px]">
            {manual ? (
              <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!code.trim()) {
                    setCodeError('Nhập mã trước khi kiểm tra');
                    return;
                  }
                  onCode(code.trim().toUpperCase());
                }}
              >
                <TextField
                  label="Mã QR in trên tem"
                  value={code}
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  autoCapitalize="characters"
                  onChange={(e) => {
                    setCode(e.target.value);
                    setCodeError(undefined);
                  }}
                  error={codeError}
                  hint={manualHint ?? 'Định dạng [LOT]-[SEQ]/[TOTAL]-[HASH]'}
                  inputClassName="font-mono"
                />
                <Button type="submit" variant="primary">
                  Kiểm tra mã
                </Button>
              </form>
            ) : (
              <QrScanner onScan={onCode} />
            )}
          </div>
          {feedback && <div className="w-full max-w-[640px]">{feedback}</div>}
        </div>
        <div className="flex items-center gap-[var(--gap-buttons)] border-t border-border px-6 py-4">
          <Button variant="secondary" icon={Keyboard} onClick={() => setManual((m) => !m)}>
            {manual ? 'Dùng camera' : 'Nhập tay'}
          </Button>
          <div className="flex-1" />
          <Button variant="primary" size="lg" icon={Check} onClick={close}>
            Xong
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
