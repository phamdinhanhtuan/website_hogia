'use client';

import { PageHeader } from '@/components/layout/page-header';
import { useSession } from '@/features/auth/use-session';
import { ApiPendingNotice } from '@/features/demo/api-pending-notice';
import { PC_IMPL } from '@/features/navigation/pc-registry';
import { RoleGate } from '@/features/navigation/role-gate';
import { findScreen } from '@/features/navigation/screens';

/** Màn PC theo slug (mọi slug trong PC_SCREENS đều có trong PC_IMPL). */
export function PcFeatureScreen({ slug }: { slug: string }) {
  const screen = findScreen('pc', slug)!;
  const { component: Screen, endpoints } = PC_IMPL[slug];
  const { mode } = useSession();
  return (
    <RoleGate screen={screen}>
      {mode === 'api' ? (
        <>
          <PageHeader title={screen.title} description={`${screen.code} · ${screen.wbs}`} />
          <ApiPendingNotice endpoints={endpoints} />
        </>
      ) : (
        <Screen />
      )}
    </RoleGate>
  );
}
