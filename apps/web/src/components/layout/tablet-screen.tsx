'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, LogOut, Pill, UserRound } from 'lucide-react';
import { DataModeBadge } from '@/components/shared/demo-badge';
import { useSession } from '@/features/auth/use-session';
import { useLogout } from '@/features/auth/use-logout';
import { roleLabel } from '@/lib/roles';

const BACK_CLASS = 'inline-flex h-btn-sm items-center gap-2 rounded-md bg-ghost px-4 font-semibold text-text hover:bg-disabled-bg';

/**
 * Khung màn hình Tablet (04-button-placement §1.1):
 * TOP BAR 72px: [← Quay lại]  Tiêu đề  [Dữ liệu demo · 👤 User ⏻]
 * Nội dung cuộn dọc; ACTION BAR dính đáy do từng màn truyền vào — nằm trong <main> để thuộc landmark.
 * `onBack`: quay lại bước trước trong CÙNG route (state nội bộ) — ưu tiên hơn `backHref`.
 */
export function TabletScreen({
  title,
  backHref,
  onBack,
  backLabel = 'Quay lại',
  actionBar,
  children,
}: {
  title: string;
  backHref?: string;
  onBack?: () => void;
  backLabel?: string;
  actionBar?: ReactNode;
  children: ReactNode;
}) {
  const { user, mode } = useSession();
  const { logout, pending } = useLogout();

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="sticky top-0 z-30 grid h-topbar grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border bg-surface px-4">
        <div className="flex items-center">
          {onBack ? (
            <button type="button" onClick={onBack} className={BACK_CLASS}>
              <ArrowLeft aria-hidden className="size-6" />
              {backLabel}
            </button>
          ) : backHref ? (
            <Link href={backHref} className={BACK_CLASS}>
              <ArrowLeft aria-hidden className="size-6" />
              {backLabel}
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2 font-bold text-primary-900">
              <span className="inline-flex size-10 items-center justify-center rounded-md bg-primary-900 text-text-inverse">
                <Pill aria-hidden className="size-6" />
              </span>
              HOGIA WMS
            </span>
          )}
        </div>
        <h1 className="truncate text-center text-h1">{title}</h1>
        <div className="flex items-center justify-end gap-3">
          <DataModeBadge mode={mode} />
          {user && (
            <span className="hidden items-center gap-2 min-[900px]:flex">
              <UserRound aria-hidden className="size-6 shrink-0 text-text-muted" />
              <span className="min-w-0 leading-tight">
                <span className="block truncate font-semibold">{user.fullName}</span>
                <span className="block truncate text-caption text-text-muted">{roleLabel(user.roles)}</span>
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={logout}
            disabled={pending}
            aria-label="Đăng xuất"
            title="Đăng xuất"
            className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-md text-text hover:bg-surface-muted disabled:text-disabled-text"
          >
            <LogOut aria-hidden className="size-6" />
          </button>
        </div>
      </header>
      <main className="flex flex-1 flex-col">
        <div className="flex-1 px-6 py-6">{children}</div>
        {actionBar}
      </main>
    </div>
  );
}
