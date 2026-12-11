'use client';

import { useState } from 'react';
import { Boxes, ChevronDown, ChevronRight, ClipboardList, Factory, FileText, Package, PackageCheck } from 'lucide-react';
import { cn } from '@/lib/cn';
import { NODE_LABEL, type TraceNode, type TraceNodeType } from './trace-model';

const ICON: Record<TraceNodeType, typeof Package> = { fg: PackageCheck, batch: Factory, material: ClipboardList, bag: Package, lot: Boxes, receipt: FileText };

/** Cây/timeline dọc có thể mở rộng (T9, P2). Mỗi nút có loại + icon + chữ (không chỉ dùng màu). */
export function TraceTree({ node, depth = 0, defaultOpenDepth = 2, onSelect }: { node: TraceNode; depth?: number; defaultOpenDepth?: number; onSelect?: (n: TraceNode) => void }) {
  const [open, setOpen] = useState(depth < defaultOpenDepth);
  const Icon = ICON[node.type];
  const has = node.children.length > 0;
  return (
    <li className="relative pl-8">
      <span aria-hidden className="absolute top-0 bottom-0 left-[15px] w-0.5 bg-border" />
      <span aria-hidden className="absolute top-3 left-0 grid size-8 place-items-center rounded-full border-2 border-primary-600 bg-surface text-primary-700">
        <Icon className="size-4" />
      </span>
      <div className="mb-3 ml-2 rounded-md border border-border bg-surface p-3 shadow-card">
        <button
          type="button"
          disabled={!has}
          aria-expanded={has ? open : undefined}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-start gap-2 text-left disabled:cursor-default"
        >
          {has ? open ? <ChevronDown aria-hidden className="mt-1 size-4 shrink-0" /> : <ChevronRight aria-hidden className="mt-1 size-4 shrink-0" /> : <span className="w-4" />}
          <span className="min-w-0 flex-1">
            <span className="text-caption font-semibold text-primary-700 uppercase">{NODE_LABEL[node.type]}</span>
            <span className={cn('block text-body font-semibold break-all', node.type !== 'material' && 'font-mono')}>{node.title}</span>
            {node.subtitle && <span className="block text-caption text-text-muted">{node.subtitle}</span>}
          </span>
        </button>
        {onSelect && (
          <button type="button" onClick={() => onSelect(node)} className="mt-2 ml-6 text-label text-primary-700 underline-offset-2 hover:underline">
            Xem chi tiết & audit<span className="sr-only"> {node.title}</span>
          </button>
        )}
        {node.details && node.details.length > 0 && (
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-border pt-2 pl-6 text-caption">
            {node.details.map((d) => (
              <div key={d.label}>
                <dt className="inline text-text-muted">{d.label}: </dt>
                <dd className="inline">{d.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {has && open && (
        <ul className="ml-2">
          {node.children.map((c) => (
            <TraceTree key={c.id} node={c} depth={depth + 1} defaultOpenDepth={defaultOpenDepth} onSelect={onSelect} />
          ))}
        </ul>
      )}
    </li>
  );
}
