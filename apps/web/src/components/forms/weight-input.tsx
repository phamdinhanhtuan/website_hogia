'use client';

import { useId } from 'react';
import { CircleCheck, CircleX } from 'lucide-react';
import { isWithinRange } from '@/lib/business-rules';
import { cn } from '@/lib/cn';
import { formatWeight, parseWeight } from '@/lib/weight';

export type WeightUnit = 'g' | 'kg';

/** Đổi chuỗi người dùng gõ sang gram nguyên; null nếu chưa hợp lệ (BR-WGT-01, chỉ qua weight.util). */
export function toGram(text: string, unit: WeightUnit): number | null {
  if (!text.trim()) return null;
  try {
    return parseWeight(text, unit);
  } catch {
    return null;
  }
}

/**
 * Ô nhập khối lượng (07-components-states §Form, 04 §1.6): số lớn text-display, bàn phím số,
 * bộ chọn đơn vị g | kg, dòng quy đổi thông minh bên dưới (BR-WGT-02), dải dung sai ✔/✖.
 */
export function WeightInput({
  label,
  value,
  unit,
  onChange,
  onUnitChange,
  range,
  error,
  disabled,
  autoFocus,
}: {
  label: string;
  value: string;
  unit: WeightUnit;
  onChange: (v: string) => void;
  onUnitChange: (u: WeightUnit) => void;
  range?: { minG: number; maxG: number };
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const id = useId();
  const grams = toGram(value, unit);
  const inRange = grams !== null && range ? isWithinRange(grams, range.minG, range.maxG) : null;
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="text-label text-text">
        {label}
      </label>
      <div className="flex items-stretch gap-3">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          autoFocus={autoFocus}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.,]/g, ''))}
          aria-invalid={!!error || inRange === false || undefined}
          aria-describedby={error ? `${id}-conv ${id}-err` : `${id}-conv`}
          className={cn(
            'h-24 min-w-0 flex-1 rounded-lg border-2 bg-surface px-6 text-right text-display text-text outline-none',
            'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
            error || inRange === false ? 'border-danger' : inRange ? 'border-success' : 'border-border-strong',
          )}
        />
        {/* Radio gốc của trình duyệt: phím mũi tên, 1 điểm dừng Tab, đọc đúng "Đơn vị, kg, 1 trên 2" */}
        <fieldset disabled={disabled} className="flex flex-col overflow-hidden rounded-lg border-2 border-border-strong">
          <legend className="sr-only">Đơn vị</legend>
          {(['kg', 'g'] as const).map((u) => (
            <label
              key={u}
              className={cn(
                'grid h-12 min-w-touch cursor-pointer place-items-center px-4 text-label',
                'has-[:focus-visible]:outline-3 has-[:focus-visible]:-outline-offset-4 has-[:focus-visible]:outline-primary-500',
                unit === u ? 'bg-primary-600 text-text-inverse' : 'bg-surface text-text',
              )}
            >
              <input type="radio" name={`${id}-unit`} value={u} checked={unit === u} onChange={() => onUnitChange(u)} className="sr-only" />
              {u}
            </label>
          ))}
        </fieldset>
      </div>
      <p id={`${id}-conv`} className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body">
        <span className="text-text-muted">
          Hiển thị: <b className="tabular text-text">{grams === null ? '—' : formatWeight(grams)}</b>
          {grams !== null && <span className="tabular"> ({grams.toLocaleString('vi-VN')} g)</span>}
        </span>
        {range && (
          <span className={cn('flex items-center gap-1.5 font-semibold', inRange === null ? 'text-text-muted' : inRange ? 'text-success' : 'text-danger')}>
            {inRange === true && <CircleCheck aria-hidden className="size-5" />}
            {inRange === false && <CircleX aria-hidden className="size-5" />}
            Dung sai: {formatWeight(range.minG)} – {formatWeight(range.maxG)}
            {inRange === true && ' · Đạt'}
            {inRange === false && ' · Ngoài dung sai'}
          </span>
        )}
      </p>
      {error && <p id={`${id}-err`} role="alert" className="text-label text-danger">{error}</p>}
    </div>
  );
}
