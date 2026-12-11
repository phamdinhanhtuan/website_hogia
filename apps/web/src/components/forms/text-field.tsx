'use client';

import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff, Lock, OctagonAlert, TriangleAlert } from 'lucide-react';
import { OCR_CONFIDENCE_DANGER_THRESHOLD, OCR_CONFIDENCE_THRESHOLD } from '@/lib/business-rules';
import { cn } from '@/lib/cn';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  /** Nhãn luôn hiển thị phía trên; không dùng placeholder thay nhãn. */
  hint?: ReactNode;
  error?: string;
  /** Độ tin cậy OCR 0..1 của trường (nếu trường lấy từ nhận dạng AI). */
  ocrConfidence?: number;
  /** Trường đã chốt/đóng băng: nền surface-muted + icon khóa. */
  locked?: boolean;
  endAdornment?: ReactNode;
  /** Class riêng cho ô input (VD font-mono cho mã lô/mã QR) */
  inputClassName?: string;
}

/** BR-RCV-03: dưới 0.85 phải cảnh báo; mốc chia vàng/đỏ lấy từ ngưỡng Backend (01-colors §6, Q-UI-01). */
function ocrLevel(c: number | undefined): 'ok' | 'warn' | 'low' {
  if (c === undefined || c >= OCR_CONFIDENCE_THRESHOLD) return 'ok';
  return c >= OCR_CONFIDENCE_DANGER_THRESHOLD ? 'warn' : 'low';
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, ocrConfidence, locked, required, id, className, endAdornment, readOnly, inputClassName, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const msgId = `${inputId}-msg`;
  const ocr = ocrLevel(ocrConfidence);
  const pct = ocrConfidence === undefined ? '' : `${Math.round(ocrConfidence * 100)}%`;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={inputId} className="text-label text-text">
        {label}
        {required && (
          <>
            <span aria-hidden className="ml-1 text-danger">*</span>
            <span className="sr-only"> (Bắt buộc)</span>
          </>
        )}
      </label>
      <div
        className={cn(
          'flex h-input items-center gap-2 rounded-md border bg-surface px-4',
          '[[data-density=compact]_&]:rounded-sm [[data-density=compact]_&]:px-3',
          'focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-primary-500',
          error
            ? 'border-2 border-danger'
            : ocr === 'low'
              ? 'border-2 border-danger bg-danger-soft'
              : ocr === 'warn'
                ? 'border-2 border-warning bg-warning-soft'
                : 'border-border-strong',
          locked && 'border-border bg-surface-muted',
        )}
      >
        {locked && <Lock role="img" aria-label="Đã khóa" className="size-5 shrink-0 text-text-muted" />}
        <input
          ref={ref}
          id={inputId}
          required={required}
          readOnly={locked || readOnly}
          aria-invalid={!!error || undefined}
          aria-describedby={[hint && !error ? hintId : '', error || ocr !== 'ok' ? msgId : ''].filter(Boolean).join(' ') || undefined}
          className={cn('h-full min-w-0 flex-1 bg-transparent text-body text-text outline-none placeholder:text-text-muted read-only:cursor-default', inputClassName)}
          {...rest}
        />
        {endAdornment}
      </div>
      {hint && !error && (
        <p id={hintId} className="text-caption text-text-muted">
          {hint}
        </p>
      )}
      {error ? (
        <p id={msgId} className="flex items-center gap-1.5 text-label text-danger">
          <OctagonAlert aria-hidden className="size-4 shrink-0" />
          {error}
        </p>
      ) : ocr === 'low' ? (
        <p id={msgId} className="flex items-center gap-1.5 text-label text-danger-fg">
          <OctagonAlert aria-hidden className="size-4 shrink-0" />
          Độ tin cậy thấp — nhập lại (AI {pct})
        </p>
      ) : ocr === 'warn' ? (
        <p id={msgId} className="flex items-center gap-1.5 text-label text-warning-fg">
          <TriangleAlert aria-hidden className="size-4 shrink-0" />
          Cần kiểm tra (AI {pct})
        </p>
      ) : null}
    </div>
  );
});

/** Ô mật khẩu có nút hiện/ẩn (vùng chạm ≥ 48px, có aria-label). */
export const PasswordField = forwardRef<HTMLInputElement, Omit<TextFieldProps, 'type' | 'endAdornment'>>(
  function PasswordField(props, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <TextField
        ref={ref}
        type={visible ? 'text' : 'password'}
        {...props}
        endAdornment={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            aria-pressed={visible}
            className="-mr-2 inline-flex min-h-touch min-w-touch items-center justify-center rounded-md text-text-muted hover:text-text"
          >
            {visible ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
          </button>
        }
      />
    );
  },
);
