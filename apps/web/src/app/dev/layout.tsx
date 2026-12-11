import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DEMO_ALLOWED } from '@/lib/config';

export const metadata: Metadata = { title: 'Thư viện thành phần' };

/** Trang trình diễn thành phần chỉ có ở bản có dữ liệu demo; bản API thật (NEXT_PUBLIC_DATA_MODE=api) trả 404. */
export default function DevLayout({ children }: LayoutProps<'/dev'>) {
  if (!DEMO_ALLOWED) notFound();
  return children;
}
