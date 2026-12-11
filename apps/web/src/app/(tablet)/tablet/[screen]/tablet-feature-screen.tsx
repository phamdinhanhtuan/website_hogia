'use client';

import { ActionBar } from '@/components/layout/action-bar';
import { TabletScreen } from '@/components/layout/tablet-screen';
import { useSession } from '@/features/auth/use-session';
import { ApiPendingNotice } from '@/features/demo/api-pending-notice';
import { findScreen } from '@/features/navigation/screens';
import { RoleGate } from '@/features/navigation/role-gate';
import { TABLET_IMPL } from '@/features/navigation/tablet-registry';
import { BackAction } from '@/features/tablet/common';
import { hasAnyRole } from '@/lib/roles';

/**
 * Màn Tablet theo slug (mọi slug trong TABLET_SCREENS đều có trong TABLET_IMPL).
 * - Dữ liệu demo + đúng vai trò: màn nghiệp vụ tự dựng khung TabletScreen của nó.
 * - Sai vai trò, hoặc chế độ API thật (Backend chưa có endpoint): vẫn có khung + nút Quay lại/Đăng xuất —
 *   PWA chạy toàn màn hình không có nút Back của trình duyệt.
 */
export function TabletFeatureScreen({ slug }: { slug: string }) {
  const screen = findScreen('tablet', slug)!;
  const { component: Screen, endpoints } = TABLET_IMPL[slug];
  const { user, mode } = useSession();
  if (!user) return null;
  if (mode === 'mock' && hasAnyRole(user.roles, screen.roles)) return <Screen />;
  return (
    <TabletScreen title={screen.title} backHref="/tablet" actionBar={<ActionBar left={<BackAction />} />}>
      <RoleGate screen={screen}>
        <ApiPendingNotice endpoints={endpoints} />
      </RoleGate>
    </TabletScreen>
  );
}
