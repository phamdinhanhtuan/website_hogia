'use client';

import { useState } from 'react';
import { BellRing } from 'lucide-react';
import { useSession } from '@/features/auth/use-session';
import { Role } from '@/types/auth';
import { useDemoDb } from '@/mocks/demo-db';
import { OverrideDecisionDialog } from './override-decision-dialog';

/**
 * Thông báo realtime xin ngoại lệ cho Trưởng kho (07: `warning` đặc, cố định trên cùng, đến khi xử lý).
 * Demo: nhận qua đồng bộ localStorage giữa các tab; Backend thật: WebSocket `override.requested`.
 */
export function OverrideAlert() {
  const { user, mode } = useSession();
  const db = useDemoDb();
  // Chỉ giữ id: yêu cầu luôn đọc lại từ dữ liệu, đã được xử lý ở máy khác thì hộp thoại tự đóng
  const [openId, setOpenId] = useState<string | null>(null);
  if (mode !== 'mock' || !user?.roles.includes(Role.TRUONG_KHO)) return null;
  const pending = db.overrides.filter((o) => o.status === 'PENDING');
  if (pending.length === 0) return null;
  const first = pending[0];
  const request = pending.find((o) => o.id === openId) ?? null;
  return (
    <>
      <div role="alert" className="sticky top-0 z-30 flex items-center gap-4 bg-warning px-6 py-3 text-text-inverse">
        <BellRing aria-hidden className="size-6 shrink-0" />
        <p className="min-w-0 flex-1 text-body">
          <b>{first.requestedBy} xin duyệt ngoại lệ — {first.lotCode}</b> · {first.materialName}
          {pending.length > 1 && <span> · và {pending.length - 1} yêu cầu khác</span>}
        </p>
        <button type="button" onClick={() => setOpenId(first.id)} className="min-h-touch rounded-md bg-surface px-5 text-label text-warning-fg [[data-density=compact]_&]:min-h-9">
          Xem & xử lý
        </button>
      </div>
      <OverrideDecisionDialog key={request?.id ?? 'none'} request={request} onClose={() => setOpenId(null)} />
    </>
  );
}
