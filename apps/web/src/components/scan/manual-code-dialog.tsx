'use client';

import { useState } from 'react';
import { ConfirmDialog } from '@/components/feedback/dialog';
import { TextField } from '@/components/forms/text-field';

/** "Nhập tay" mã QR khi không quét được (BR-RCV-04, T4/T7). */
export function ManualCodeDialog({
  open,
  onClose,
  onSubmit,
  title = 'Nhập tay mã QR bao',
  example,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (code: string) => void;
  title?: string;
  example?: string;
}) {
  const [code, setCode] = useState('');
  const trimmed = code.trim();
  function submit() {
    if (!trimmed) return;
    onSubmit(trimmed.toUpperCase());
    setCode('');
    onClose();
  }
  return (
    <ConfirmDialog
      open={open}
      tone="info"
      title={title}
      confirmLabel="Xác nhận mã"
      confirmVariant="primary"
      confirmDisabledReason={trimmed ? undefined : 'Nhập mã in dưới QR trên tem bao'}
      onCancel={() => {
        setCode('');
        onClose();
      }}
      onConfirm={submit}
    >
      <TextField
        label="Mã QR in trên tem"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        }}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        hint={example ? `Định dạng [LOT]-[SEQ]/[TOTAL]-[HASH], VD ${example}` : 'Định dạng [LOT]-[SEQ]/[TOTAL]-[HASH]'}
        inputClassName="font-mono"
      />
    </ConfirmDialog>
  );
}
