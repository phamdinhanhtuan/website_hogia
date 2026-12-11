import type { MetadataRoute } from 'next';

/** Web App Manifest — cài đặt PWA lên Tablet (màn hình chính). Service worker/offline: chưa làm ở GĐ1. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'HOGIA WMS — Kho Nguyên liệu & Sản xuất Dược',
    short_name: 'HOGIA WMS',
    description: 'Quản lý Kho Nguyên liệu & Sản xuất Dược phẩm (GSP/GMP)',
    start_url: '/login',
    scope: '/',
    display: 'standalone',
    orientation: 'landscape',
    lang: 'vi',
    // Manifest không đọc được biến CSS: theme = token --color-surface, nền khởi động = token --color-bg.
    theme_color: '#FFFFFF',
    background_color: '#F8FAFC',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  };
}
