'use client';
import { useState } from 'react';
type Props = { valueGrams: number; onChange: (grams: number) => void };
export function WeightInput({ valueGrams, onChange }: Props) {
  const [unit, setUnit] = useState<'g' | 'kg'>('kg');
  const display = unit === 'kg' ? (valueGrams / 1000).toString() : valueGrams.toString();
  return <div className="flex gap-2">
    <input aria-label="Khối lượng" type="number" min="0" step={unit === 'kg' ? '0.001' : '1'}
      value={display} onChange={e => {
        const n = Number(e.target.value);
        if (Number.isFinite(n) && n >= 0) onChange(Math.round(unit === 'kg' ? n * 1000 : n));
      }} className="min-w-0 flex-1 rounded-lg border p-3" />
    <select aria-label="Đơn vị" value={unit} onChange={e => setUnit(e.target.value as 'g' | 'kg')} className="rounded-lg border p-3">
      <option value="kg">kg</option><option value="g">gram</option>
    </select>
    <span className="self-center text-sm text-slate-500">{valueGrams.toLocaleString('vi-VN')} g lưu hệ thống</span>
  </div>;
}
