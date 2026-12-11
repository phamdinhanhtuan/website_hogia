import type { ReactNode } from 'react';
import { SEED_BAGS } from '@/mocks/demo-seed';

/** QR thật của 20 bao LOT2026-0123 trong dữ liệu demo — dùng minh họa tem/QR. */
export const SAMPLE_QR = SEED_BAGS.filter((b) => b.lotCode === 'LOT2026-0123').map((b) => b.qr);

/** Khung 1 mục trong Thư viện thành phần. */
export function Section({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-lg border border-border bg-surface p-6 shadow-card">
      <h2 id={id} className="text-h2">
        {title}
      </h2>
      {note && <p className="mt-1 text-caption text-text-muted">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}
