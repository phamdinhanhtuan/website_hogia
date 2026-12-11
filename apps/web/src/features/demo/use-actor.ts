'use client';

import { useSession } from '@/features/auth/use-session';
import type { SessionUser } from '@/types/auth';

/** Người đang thao tác (màn nghiệp vụ chỉ hiển thị sau SessionGuard nên luôn có user). */
export function useActor(): SessionUser {
  const { user } = useSession();
  return user ?? { id: '-', username: '-', fullName: '-', roles: [] };
}
