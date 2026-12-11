import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { API_ALLOWED, DEMO_ALLOWED } from '@/lib/config';

export const metadata: Metadata = { title: 'Thư viện thành phần' };

/** Thư viện thành phần chỉ dành cho dev (bản `mock`); bản `api` và bản trình diễn khách hàng (`demo`) trả 404. */
export default function DevLayout({ children }: LayoutProps<'/dev'>) {
  if (!DEMO_ALLOWED || !API_ALLOWED) notFound();
  return children;
}
