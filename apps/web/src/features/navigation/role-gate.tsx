'use client';

import type { ReactNode } from 'react';
import { ShieldX } from 'lucide-react';
import { EmptyState } from '@/components/feedback/state-panels';
import { useSession } from '@/features/auth/use-session';
import { hasAnyRole, roleLabel } from '@/lib/roles';
import type { ScreenDef } from './screens';

/**
 * Ẩn chức năng với vai trò không có quyền (ma trận DOCX §8 — đang là ĐỀ XUẤT chờ xác nhận).
 * Đây chỉ là lớp giao diện: quyền thật do Backend kiểm tra (RolesGuard) ở từng endpoint.
 */
export function RoleGate({ screen, children }: { screen: ScreenDef; children: ReactNode }) {
  const { user } = useSession();
  if (!user) return null;
  if (!hasAnyRole(user.roles, screen.roles)) {
    return (
      <div className="p-6">
        <EmptyState
          icon={ShieldX}
          title="Vai trò của bạn không dùng chức năng này"
          description={`${roleLabel(user.roles)} không có quyền "${screen.title}" theo ma trận phân quyền DOCX §8.`}
        />
      </div>
    );
  }
  return <>{children}</>;
}
