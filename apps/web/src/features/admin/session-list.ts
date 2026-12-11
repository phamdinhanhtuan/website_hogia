'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { listDemoSessions } from '@/features/auth/session-store';

/** Danh sách phiên demo (localStorage registry) — cập nhật realtime qua sự kiện storage + nhịp 5 giây. */
function subscribe(cb: () => void) {
  window.addEventListener('storage', cb);
  const t = window.setInterval(cb, 5000);
  return () => {
    window.removeEventListener('storage', cb);
    window.clearInterval(t);
  };
}
const read = () => JSON.stringify(listDemoSessions());
const server = () => '[]';

export function useDemoSessions(): { username: string; lastActivity: number }[] {
  const raw = useSyncExternalStore(subscribe, read, server);
  return useMemo(() => JSON.parse(raw) as { username: string; lastActivity: number }[], [raw]);
}
