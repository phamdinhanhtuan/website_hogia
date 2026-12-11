'use client';

import { useState } from 'react';
import { ScanLine, Search } from 'lucide-react';
import { EmptyState } from '@/components/feedback/state-panels';
import { TextField } from '@/components/forms/text-field';
import { ActionBar } from '@/components/layout/action-bar';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { ScanSheet } from '@/components/scan/scan-sheet';
import { Button } from '@/components/shared/button';
import { BackAction } from '@/features/tablet/common';
import { useDemoDb } from '@/mocks/demo-db';
import { detectKind, traceBackward, traceForward } from './trace-model';
import { TraceTree } from './trace-tree';

/** T9 — Truy xuất nhanh (BR-TRC-01). */
export function T9Trace() {
  const db = useDemoDb();
  const [input, setInput] = useState('');
  const [code, setCode] = useState('');
  const [scanOpen, setScanOpen] = useState(false);
  const kind = detectKind(db, code);
  const tree = kind === 'fg' ? traceBackward(db, code) : kind === 'raw' ? traceForward(db, code) : null;

  return (
    <TabletScreen title="Truy xuất nhanh" backHref="/tablet" actionBar={<ActionBar left={<BackAction />} />}>
      <div className="mx-auto flex max-w-[1000px] flex-col gap-5">
        <form
          className="flex items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setCode(input.trim().toUpperCase());
          }}
        >
          <TextField
            label="Mã lô thành phẩm, mã lô kho hoặc mã QR bao"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            inputClassName="font-mono"
            className="flex-1"
            hint="VD: TP2026-012-06 · LOT2026-0118 · quét QR trên tem bao"
            autoComplete="off"
            spellCheck={false}
          />
          <Button type="button" variant="secondary" icon={ScanLine} onClick={() => setScanOpen(true)} className="mb-7">Quét</Button>
          <Button type="submit" variant="primary" icon={Search} className="mb-7" disabled={!input.trim()}>Tra cứu</Button>
        </form>
        {!code ? (
          <EmptyState icon={Search} title="Nhập hoặc quét mã để truy xuất" description="Kết quả hiển thị dạng timeline: Thành phẩm ← Lô SX ← Bao NL ← Lô kho ← Phiếu nhập cảng." />
        ) : !tree ? (
          <EmptyState icon={Search} title={`Không tìm thấy “${code}”`} description="Kiểm tra lại mã. Mã lô thành phẩm chỉ có sau khi lô hoàn tất đóng gói." />
        ) : (
          <ul aria-label="Kết quả truy xuất">
            <TraceTree key={tree.id} node={tree} defaultOpenDepth={4} />
          </ul>
        )}
      </div>
      <ScanSheet
        open={scanOpen}
        onOpenChange={setScanOpen}
        title="Quét mã để truy xuất"
        onCode={(c) => {
          setInput(c);
          setCode(c.toUpperCase());
          setScanOpen(false);
        }}
      />
    </TabletScreen>
  );
}
