'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useSession } from '@/features/auth/use-session';
import { useDemoDb } from '@/mocks/demo-db';
import { Role } from '@/types/auth';

/**
 * P3 — Toast realtime khi có yêu cầu xin ngoại lệ MỚI (Trưởng kho, PC). Cảnh báo giữ "đến khi xử lý" (07-components):
 * yêu cầu đã duyệt/từ chối (ở tab này hoặc tab khác) thì toast tương ứng tự gỡ.
 * Demo: phát hiện qua đồng bộ localStorage giữa các tab; Backend thật: WebSocket `override.requested`.
 */
export function useOverrideToasts() {
  const { user, mode } = useSession();
  const db = useDemoDb();
  const router = useRouter();
  const seen = useRef<Set<string> | null>(null);
  const enabled = mode === 'mock' && !!user?.roles.includes(Role.TRUONG_KHO);

  useEffect(() => {
    if (!enabled) return;
    const pending = db.overrides.filter((o) => o.status === 'PENDING');
    if (!seen.current) {
      seen.current = new Set(pending.map((o) => o.id)); // lần đầu: không toast các yêu cầu cũ
      return;
    }
    for (const o of db.overrides) {
      if (o.status === 'PENDING' || !seen.current.has(o.id)) continue;
      seen.current.delete(o.id);
      toast.dismiss(o.id);
    }
    for (const o of pending) {
      if (seen.current.has(o.id)) continue;
      seen.current.add(o.id);
      toast.warning(`${o.requestedBy} xin duyệt ngoại lệ — ${o.lotCode}`, {
        id: o.id,
        description: `${o.materialName} · ${o.orderCode} lô ${o.batchNo}`,
        duration: Infinity,
        closeButton: true,
        action: { label: 'Xem & xử lý', onClick: () => router.push('/pc/phe-duyet') },
      });
    }
  }, [db.overrides, enabled, router]);
}
