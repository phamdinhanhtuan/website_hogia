import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/sonner';
import { SessionGuard } from '@/features/auth/session-guard';
import { TABLET_HOME_ROLES } from '@/features/navigation/screens';
import { TITLE_TEMPLATE } from '@/lib/config';

/** `title` dạng chuỗi ở layout trung gian sẽ xóa template của layout gốc → khai báo lại template cho các màn con. */
export const metadata: Metadata = { title: { default: 'Việc của tôi', template: TITLE_TEMPLATE } };

/** Khu vực Tablet: luôn mật độ cảm ứng (nút 56/64px, chữ 18px) bất kể độ rộng màn hình. */
export default function TabletLayout({ children }: LayoutProps<'/tablet'>) {
  return (
    <div data-density="touch">
      <SessionGuard allowedRoles={TABLET_HOME_ROLES}>{children}</SessionGuard>
      {/* 07-components-states: Tablet trên-giữa, không che Action Bar */}
      <Toaster position="top-center" visibleToasts={3} />
    </div>
  );
}
