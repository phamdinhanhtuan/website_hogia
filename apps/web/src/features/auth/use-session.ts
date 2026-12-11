'use client';

import { useSyncExternalStore } from 'react';
import { sessionStore, type SessionSnapshot } from './session-store';
import { dataModeStore } from './data-mode-store';
import type { DataMode } from '@/lib/config';

export function useSession(): SessionSnapshot {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.getSnapshot, sessionStore.getServerSnapshot);
}

export function useDataMode(): DataMode {
  return useSyncExternalStore(dataModeStore.subscribe, dataModeStore.getSnapshot, dataModeStore.getServerSnapshot);
}
