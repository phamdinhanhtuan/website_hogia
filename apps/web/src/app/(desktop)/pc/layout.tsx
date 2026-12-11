import type { Metadata } from 'next';
import { PcShell } from '@/components/layout/pc-shell';
import { Toaster } from '@/components/ui/sonner';
import { SessionGuard } from '@/features/auth/session-guard';
import { PC_HOME } from '@/features/navigation/screens';
import { TITLE_TEMPLATE } from '@/lib/config';

/** Tiêu đề tab riêng từng màn (WCAG 2.4.2) — mẫu "%s · HOGIA WMS" ở root layout; màn con ghi đè trong [screen]/page. */
/** `title` dạng chuỗi ở layout trung gian sẽ xóa template của layout gốc → khai báo lại template cho các màn con. */
export const metadata: Metadata = { title: { default: PC_HOME.title, template: TITLE_TEMPLATE } };

/** Khu vực PC: mật độ gọn (nút 36px, chữ 14px), Sidebar + Header. */
export default function DesktopLayout({ children }: LayoutProps<'/pc'>) {
  return (
    <div data-density="compact">
      <SessionGuard allowedRoles={PC_HOME.roles}>
        <PcShell>{children}</PcShell>
      </SessionGuard>
      {/* 07-components-states: PC trên-phải */}
      <Toaster position="top-right" visibleToasts={4} />
    </div>
  );
}
