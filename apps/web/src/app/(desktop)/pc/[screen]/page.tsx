import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PC_SCREENS, findScreen } from '@/features/navigation/screens';
import { FullPageLoading } from '@/features/auth/session-guard';
import { PcFeatureScreen } from './pc-feature-screen';

export function generateStaticParams() {
  return PC_SCREENS.map((s) => ({ screen: s.slug }));
}

/** Tiêu đề tab theo màn (WCAG 2.4.2): "Tồn kho & cảnh báo · HOGIA WMS". */
export async function generateMetadata({ params }: PageProps<'/pc/[screen]'>): Promise<Metadata> {
  const { screen } = await params;
  const def = findScreen('pc', screen);
  return def ? { title: def.title } : {};
}

/** Đọc params trong Suspense để phần khung dùng chung vẫn prefetch được (Next 16 instant navigation). */
async function ScreenResolver({ params }: { params: PageProps<'/pc/[screen]'>['params'] }) {
  const { screen } = await params;
  if (!findScreen('pc', screen)) notFound();
  return <PcFeatureScreen slug={screen} />;
}

export default function PcFeaturePage({ params }: PageProps<'/pc/[screen]'>) {
  return (
    <Suspense fallback={<FullPageLoading label="Đang mở màn hình…" />}>
      <ScreenResolver params={params} />
    </Suspense>
  );
}
