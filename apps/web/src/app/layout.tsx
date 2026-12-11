import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { APP_NAME, TITLE_TEMPLATE } from '@/lib/config';
import './globals.css';

/** Inter hỗ trợ tiếng Việt đầy đủ (02-typography). */
const inter = Inter({ subsets: ['latin', 'vietnamese'], display: 'swap' });

export const metadata: Metadata = {
  title: { default: APP_NAME, template: TITLE_TEMPLATE },
  description: 'Hệ thống Quản lý Kho Nguyên liệu & Sản xuất Dược phẩm (GSP/GMP)',
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: 'default' },
  robots: { index: false, follow: false },
  // Không để iOS tự biến mã lô/khối lượng/số phiếu thành liên kết gọi điện, email, địa chỉ.
  formatDetection: { telephone: false, email: false, address: false, date: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  // Màu thanh trạng thái PWA = token --color-surface (thanh trên cùng nền trắng). Metadata không đọc được biến CSS.
  themeColor: '#FFFFFF',
  colorScheme: 'light',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
