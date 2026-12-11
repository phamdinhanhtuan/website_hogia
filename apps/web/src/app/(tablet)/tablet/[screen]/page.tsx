import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TABLET_SCREENS, findScreen } from '@/features/navigation/screens';
import { FullPageLoading } from '@/features/auth/session-guard';
import { TabletFeatureScreen } from './tablet-feature-screen';

export function generateStaticParams() {
  return TABLET_SCREENS.map((s) => ({ screen: s.slug }));
}

/** Tiêu đề tab theo màn (WCAG 2.4.2): "Nhập kho lớp 2 · HOGIA WMS". */
export async function generateMetadata({ params }: PageProps<'/tablet/[screen]'>): Promise<Metadata> {
  const { screen } = await params;
  const def = findScreen('tablet', screen);
  return def ? { title: def.title } : {};
}

/** Đọc params trong Suspense để phần khung dùng chung vẫn prefetch được (Next 16 instant navigation). */
async function ScreenResolver({ params }: { params: PageProps<'/tablet/[screen]'>['params'] }) {
  const { screen } = await params;
  if (!findScreen('tablet', screen)) notFound();
  return <TabletFeatureScreen slug={screen} />;
}

export default function TabletFeaturePage({ params }: PageProps<'/tablet/[screen]'>) {
  return (
    <Suspense fallback={<FullPageLoading label="Đang mở màn hình…" />}>
      <ScreenResolver params={params} />
    </Suspense>
  );
}
