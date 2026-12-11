'use client';

import { forwardRef, useId, type ButtonHTMLAttributes } from 'react';
import { LoaderCircle, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

/** 6 loại nút duy nhất (03-buttons §1). */
export type ButtonVariant = 'primary' | 'confirm' | 'danger' | 'warning' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  /** Đang gửi: giữ kích thước, thay icon bằng spinner, khóa bấm lần 2. */
  loading?: boolean;
  /** Bắt buộc khi disabled: lý do vì sao bị khóa (03-buttons §3). */
  disabledReason?: string;
  fullWidth?: boolean;
}

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-primary-600 text-text-inverse enabled:hover:bg-primary-700',
  confirm: 'bg-success text-text-inverse enabled:hover:bg-success-hover',
  danger: 'bg-danger text-text-inverse enabled:hover:bg-danger-hover',
  warning: 'bg-warning text-text-inverse enabled:hover:bg-warning-hover',
  secondary: 'bg-surface text-primary-700 border-2 border-primary-600 enabled:hover:bg-primary-50',
  ghost: 'bg-ghost text-text enabled:hover:bg-disabled-bg',
};

/** Bản cho <a>: :enabled không áp dụng cho thẻ a nên khai báo hover riêng (Tailwind cần chuỗi class đầy đủ). */
const LINK_VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-primary-600 text-text-inverse hover:bg-primary-700',
  confirm: 'bg-success text-text-inverse hover:bg-success-hover',
  danger: 'bg-danger text-text-inverse hover:bg-danger-hover',
  warning: 'bg-warning text-text-inverse hover:bg-warning-hover',
  secondary: 'bg-surface text-primary-700 border-2 border-primary-600 hover:bg-primary-50',
  ghost: 'bg-ghost text-text hover:bg-disabled-bg',
};

const SIZE: Record<ButtonSize, string> = {
  sm: 'h-btn-sm min-w-touch px-4 text-label',
  md: 'h-btn-md min-w-[120px] px-6 text-body',
  lg: 'h-btn-lg min-w-[160px] px-7 text-[20px]',
};

/** Class nút dùng chung cho thẻ <Link> điều hướng trông như nút (cùng màu/kích thước). */
export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md'): string {
  return cn(
    'inline-flex max-w-full shrink-0 select-none items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-[background-color,transform] duration-150 active:scale-[0.98]',
    LINK_VARIANT[variant],
    SIZE[size],
  );
}

const ICON_SIZE: Record<ButtonSize, string> = { sm: 'size-5', md: 'size-6', lg: 'size-6' };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    icon: Icon,
    loading = false,
    disabled,
    disabledReason,
    fullWidth,
    className,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  const reasonId = useId();
  const isDisabled = disabled || loading;
  const showReason = disabled && !!disabledReason;
  return (
    <>
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        aria-describedby={showReason ? reasonId : undefined}
        title={showReason ? disabledReason : undefined}
        className={cn(
          'inline-flex max-w-full shrink-0 select-none items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap',
          'transition-[background-color,transform] duration-150 enabled:active:scale-[0.98]',
          // Loading giữ nguyên màu nút (03-buttons §3); chỉ trạng thái disabled thật mới tô xám.
          disabled
            ? 'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-disabled-bg disabled:text-disabled-text'
            : loading && 'cursor-progress',
          VARIANT[variant],
          SIZE[size],
          fullWidth && 'w-full',
          className,
        )}
        {...rest}
      >
        {loading ? (
          <LoaderCircle aria-hidden className={cn(ICON_SIZE[size], 'animate-spin')} />
        ) : (
          Icon && <Icon aria-hidden className={ICON_SIZE[size]} />
        )}
        {/* Nhãn chữ dài hơn chỗ trống (màn hẹp) → cắt "…" thay vì tràn khỏi nút; tên truy cập vẫn đủ. */}
        {typeof children === 'string' ? <span className="min-w-0 truncate">{children}</span> : children}
      </button>
      {showReason && (
        <span id={reasonId} className="sr-only">
          {disabledReason}
        </span>
      )}
    </>
  );
});
